#!/usr/bin/env python3
"""Busca y descarga imágenes con licencia abierta desde Openverse.

    python3 openverse.py buscar "coffee shop" --formato vertical
    python3 openverse.py descargar ID [ID ...]
    python3 openverse.py registrar CORREO    (una sola vez, para tener cupo propio)
    python3 openverse.py estado              (ver si la clave está activa)

Por defecto solo muestra imágenes que permiten uso comercial y modificación.
Cada descarga queda anotada en imagenes/CREDITOS.md.
"""
import argparse
import functools
import json
import os
import re
import secrets
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

BASE = "https://api.openverse.org/v1/"
API = BASE + "images/"
CARPETA = Path(__file__).resolve().parent / "imagenes"
CLAVE = Path(__file__).resolve().parent / ".openverse.json"  # ignorado por Git
FORMATOS = {"vertical": "tall", "horizontal": "wide", "cuadrado": "square"}
EXTENSIONES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/svg+xml": "svg",
}
# Licencias que permiten a la vez uso comercial y modificación.
LICENCIAS_LIBRES = {"cc0", "pdm", "by", "by-sa"}


@functools.cache
def token():
    clave = json.loads(CLAVE.read_text("utf-8"))
    formulario = {
        "grant_type": "client_credentials",
        "client_id": clave["client_id"],
        "client_secret": clave["client_secret"],
    }
    cuerpo = urllib.parse.urlencode(formulario).encode()
    return json.loads(pedir(BASE + "auth_tokens/token/", cuerpo, con_clave=False)[0])["access_token"]


def pedir(url, cuerpo=None, con_clave=True):
    """Hace un GET, o un POST de formulario si hay cuerpo. Usa la clave si está guardada."""
    pedido = urllib.request.Request(url, data=cuerpo, headers={"User-Agent": "openverse-script/1.0"})
    if con_clave and CLAVE.exists():
        pedido.add_header("Authorization", f"Bearer {token()}")
    try:
        with urllib.request.urlopen(pedido, timeout=60) as r:
            return r.read(), r.headers.get_content_type()
    except urllib.error.HTTPError as e:
        if e.code == 429:
            espera = e.headers.get("Retry-After", "")
            cuando = f"en unos {int(espera) // 60 + 1} minutos" if espera.isdigit() else "más tarde"
            sys.exit(f"Openverse: cupo de consultas agotado para esta conexión; reintenta {cuando}.")
        sys.exit(f"Openverse respondió HTTP {e.code}: {e.read(300).decode('utf-8', 'replace')}")
    except urllib.error.URLError as e:
        sys.exit(f"No se pudo conectar con {urllib.parse.urlsplit(url).hostname}: {e.reason}")


def buscar(args):
    parametros = {"q": args.texto, "page_size": args.cantidad, "page": args.pagina}
    if not args.todas_las_licencias:
        parametros["license_type"] = "commercial,modification"
    if args.formato:
        parametros["aspect_ratio"] = FORMATOS[args.formato]
    datos = json.loads(pedir(API + "?" + urllib.parse.urlencode(parametros))[0])
    if not datos["results"]:
        print("Sin resultados. Prueba con palabras en inglés: la mayoría de las etiquetas lo están.")
    for img in datos["results"]:
        print(f"{img['id']}  {img.get('title') or 'Sin título'}")
        print(
            f"    {img.get('width')}x{img.get('height')} · "
            f"{img['license'].upper()} {img.get('license_version') or ''} · "
            f"{img.get('creator') or 'autor desconocido'} · {img.get('foreign_landing_url')}"
        )


def descargar(args):
    CARPETA.mkdir(exist_ok=True)
    creditos = CARPETA / "CREDITOS.md"
    for id_ in args.ids:
        img = json.loads(pedir(f"{API}{id_}/")[0])
        contenido, tipo = pedir(f"{API}{id_}/thumb/?full_size=true&compressed=false")
        if tipo not in EXTENSIONES:
            sys.exit(f"{id_}: Openverse no devolvió una imagen ({tipo}).")

        titulo = unicodedata.normalize("NFKD", img.get("title") or "imagen")
        titulo = titulo.encode("ascii", "ignore").decode().lower()
        nombre = re.sub(r"[^a-z0-9]+", "-", titulo).strip("-")[:50]
        archivo = CARPETA / f"{nombre or 'imagen'}-{str(id_)[:8]}.{EXTENSIONES[tipo]}"
        archivo.write_bytes(contenido)

        anotado = creditos.read_text("utf-8") if creditos.exists() else "# Créditos de imágenes\n\n"
        if archivo.name not in anotado:
            anotado += f"- `{archivo.name}`: {img['attribution']} Fuente: {img['foreign_landing_url']}\n"
            creditos.write_text(anotado, "utf-8")

        print(f"{archivo} ({len(contenido) // 1024} KB)")
        print(f"    {img['attribution']}")
        if img["license"] not in LICENCIAS_LIBRES:
            print(f"    AVISO: la licencia {img['license'].upper()} limita el uso comercial o la edición.")


def registrar(args):
    if CLAVE.exists():
        sys.exit(f"Ya hay una clave guardada en {CLAVE}; no se registra otra.")
    formulario = {
        "name": f"buscador-imagenes-{secrets.token_hex(4)}",
        "description": "Small personal script that searches for openly licensed images and "
        "downloads a few of them, with attribution, to illustrate short videos.",
        "email": args.correo,
    }
    cuerpo = urllib.parse.urlencode(formulario).encode()
    respuesta = pedir(BASE + "auth_tokens/register/", cuerpo, con_clave=False)[0]
    # Openverse no vuelve a mostrar la clave: se guarda antes de cualquier otra cosa.
    with os.fdopen(os.open(CLAVE, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as f:
        f.write(respuesta)
    print(f"Registro hecho. La clave quedó en {CLAVE.name} (no se sube a Git).")
    print("Falta un paso: abre el correo de Openverse y pulsa el enlace de confirmación.")


def estado(args):
    if not CLAVE.exists():
        sys.exit("No hay clave guardada; se usa el cupo anónimo.")
    datos = json.loads(pedir(BASE + "rate_limit/")[0])
    print("Correo confirmado:", "sí" if datos["verified"] else "no, sigue el cupo anónimo")
    print("Consultas hoy:", datos["requests_today"] or 0)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(required=True)

    b = sub.add_parser("buscar", help="buscar imágenes")
    b.add_argument("texto")
    b.add_argument("--formato", choices=FORMATOS)
    b.add_argument("--cantidad", type=int, default=10, choices=range(1, 21), metavar="1-20")
    b.add_argument("--pagina", type=int, default=1)
    b.add_argument("--todas-las-licencias", action="store_true", help="incluir las que limitan uso comercial o edición")
    b.set_defaults(func=buscar)

    d = sub.add_parser("descargar", help="descargar imágenes por ID")
    d.add_argument("ids", nargs="+", type=uuid.UUID, metavar="ID")
    d.set_defaults(func=descargar)

    r = sub.add_parser("registrar", help="pedir una clave propia a Openverse")
    r.add_argument("correo")
    r.set_defaults(func=registrar)

    e = sub.add_parser("estado", help="ver si la clave está activa")
    e.set_defaults(func=estado)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
