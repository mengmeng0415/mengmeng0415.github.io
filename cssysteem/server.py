#!/usr/bin/env python3
"""Local HTTP server for the CS Knowledge prototype with persistent disk storage for dev notes."""

import base64
import json
import os
import re
import sys
import time
import uuid
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
NOTES_FILE = os.path.join(ROOT_DIR, "notes.json")
NOTES_JS_FILE = os.path.join(ROOT_DIR, "notes_data.js")
IMAGES_DIR = os.path.join(ROOT_DIR, "notes_images")

os.makedirs(IMAGES_DIR, exist_ok=True)
if not os.path.exists(NOTES_FILE):
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        json.dump([], f, ensure_ascii=False, indent=2)


def read_notes():
    try:
        with open(NOTES_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []


def write_notes(notes):
    tmp_path = NOTES_FILE + ".tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(notes, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, NOTES_FILE)
    tmp_js = NOTES_JS_FILE + ".tmp"
    with open(tmp_js, "w", encoding="utf-8") as f:
        f.write("window.INITIAL_NOTES = " + json.dumps(notes, ensure_ascii=False, indent=2) + ";\n")
    os.replace(tmp_js, NOTES_JS_FILE)


class NotesRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        if self.path.startswith("/api/") or self.path.endswith((".html", ".js", ".css")) or self.path == "/":
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def _send_json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/notes":
            self._send_json(HTTPStatus.OK, {"ok": True, "notes": read_notes()})
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/notes/upload":
            try:
                body = self._read_json_body()
                data_url = body.get("dataUrl", "")
                match = re.match(r"^data:image/([a-zA-Z0-9.+-]+);base64,(.+)$", data_url, re.S)
                if not match:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": "Invalid image dataUrl"})
                    return
                ext = match.group(1).lower().replace("jpeg", "jpg")
                if ext not in ("png", "jpg", "gif", "webp", "svg+xml"):
                    ext = "png"
                if ext == "svg+xml":
                    ext = "svg"
                raw_bytes = base64.b64decode(match.group(2))
                filename = f"note_{int(time.time() * 1000)}_{uuid.uuid4().hex[:6]}.{ext}"
                filepath = os.path.join(IMAGES_DIR, filename)
                with open(filepath, "wb") as f:
                    f.write(raw_bytes)
                self._send_json(HTTPStatus.OK, {"ok": True, "url": f"./notes_images/{filename}"})
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/notes":
            try:
                body = self._read_json_body()
                notes = read_notes()
                now_str = time.strftime("%Y-%m-%d %H:%M:%S")
                note = {
                    "id": f"note-{int(time.time() * 1000)}-{uuid.uuid4().hex[:4]}",
                    "n": len(notes) + 1,
                    "title": str(body.get("title") or "").strip(),
                    "module": str(body.get("module") or "通用").strip(),
                    "html": str(body.get("html") or ""),
                    "sel": str(body.get("sel") or body.get("selector") or "").strip(),
                    "selector": str(body.get("sel") or body.get("selector") or "").strip(),
                    "type": str(body.get("type") or "el").strip(),
                    "label": str(body.get("label") or body.get("targetText") or "").strip(),
                    "targetText": str(body.get("label") or body.get("targetText") or "").strip(),
                    "color": str(body.get("color") or "#ff7a45").strip(),
                    "rx": float(body.get("rx") if body.get("rx") is not None else 1.0),
                    "ry": float(body.get("ry") if body.get("ry") is not None else 0.0),
                    "ax": float(body.get("ax") if body.get("ax") is not None else 0.0),
                    "ay": float(body.get("ay") if body.get("ay") is not None else 0.0),
                    "aw": float(body.get("aw") if body.get("aw") is not None else 1.0),
                    "ah": float(body.get("ah") if body.get("ah") is not None else 1.0),
                    "w": int(body.get("w") or 460),
                    "h": int(body.get("h") or 340),
                    "navId": str(body.get("navId") or "").strip(),
                    "slTab": str(body.get("slTab") or "").strip(),
                    "slMethod": str(body.get("slMethod") or "").strip(),
                    "author": str(body.get("author") or "产品经理").strip(),
                    "createdAt": now_str,
                    "updatedAt": now_str,
                }
                notes.append(note)
                for idx, item in enumerate(notes):
                    item["n"] = idx + 1
                write_notes(notes)
                self._send_json(HTTPStatus.OK, {"ok": True, "note": note, "notes": notes})
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": str(exc)})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Not found"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/notes/reorder":
            try:
                body = self._read_json_body()
                ids = body.get("ids") or []
                notes = read_notes()
                by_id = {n.get("id"): n for n in notes}
                reordered = [by_id[i] for i in ids if i in by_id]
                seen = set(ids)
                for n in notes:
                    if n.get("id") not in seen:
                        reordered.append(n)
                for idx, item in enumerate(reordered):
                    item["n"] = idx + 1
                write_notes(reordered)
                self._send_json(HTTPStatus.OK, {"ok": True, "notes": reordered})
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": str(exc)})
            return

        if parsed.path.startswith("/api/notes/"):
            note_id = parsed.path[len("/api/notes/"):]
            try:
                body = self._read_json_body()
                notes = read_notes()
                target = next((n for n in notes if n.get("id") == note_id), None)
                if not target:
                    self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Note not found"})
                    return
                for key in ("title", "module", "html", "sel", "selector", "type", "label", "targetText", "color", "rx", "ry", "ax", "ay", "aw", "ah", "w", "h", "navId", "slTab", "slMethod"):
                    if key in body:
                        target[key] = body[key]
                target["updatedAt"] = time.strftime("%Y-%m-%d %H:%M:%S")
                write_notes(notes)
                self._send_json(HTTPStatus.OK, {"ok": True, "note": target, "notes": notes})
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"ok": False, "error": str(exc)})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Not found"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/notes/"):
            note_id = parsed.path[len("/api/notes/"):]
            notes = read_notes()
            next_notes = [n for n in notes if n.get("id") != note_id]
            if len(next_notes) == len(notes):
                self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Note not found"})
                return
            for idx, item in enumerate(next_notes):
                item["n"] = idx + 1
            write_notes(next_notes)
            self._send_json(HTTPStatus.OK, {"ok": True, "notes": next_notes})
            return

        self._send_json(HTTPStatus.NOT_FOUND, {"ok": False, "error": "Not found"})


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4175
    server = ReusableThreadingHTTPServer(("127.0.0.1", port), NotesRequestHandler)
    print(f"Serving on http://127.0.0.1:{port} with persistent notes API")
    server.serve_forever()
