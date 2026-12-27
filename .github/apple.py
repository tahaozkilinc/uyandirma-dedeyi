"""App Store Connect hazirligi: paket kimligini kaydeder, Team ID'yi bulur, uygulama kaydini denetler.
Kullanim: python3 apple.py <anahtar.p8> <paket kimligi>   (ASC_KEY_ID ve ASC_ISSUER_ID ortamdan okunur)"""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

API = os.environ.get("ASC_API", "https://api.appstoreconnect.apple.com/v1/")


def dur(mesaj):
    print("::error::" + mesaj)
    sys.exit(1)


def b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def ham_imza(der):
    """openssl'in DER imzasini JWT'nin istedigi 64 baytlik r|s bicimine cevirir."""
    i, cikti = 2, b""
    for _ in range(2):
        n = der[i + 1]
        cikti += int.from_bytes(der[i + 2:i + 2 + n], "big").to_bytes(32, "big")
        i += 2 + n
    return cikti


def jeton(p8):
    simdi = int(time.time())
    bas = b64(json.dumps({"alg": "ES256", "kid": os.environ["ASC_KEY_ID"].strip(), "typ": "JWT"}).encode())
    govde = b64(json.dumps({"iss": os.environ["ASC_ISSUER_ID"].strip(), "iat": simdi - 10, "exp": simdi + 600, "aud": "appstoreconnect-v1"}).encode())
    veri = f"{bas}.{govde}"
    r = subprocess.run(["openssl", "dgst", "-sha256", "-sign", p8], input=veri.encode(), capture_output=True)
    if r.returncode:
        dur("ASC_KEY_P8 okunamadi. .p8 dosyasinin tamamini, BEGIN ve END satirlariyla birlikte yapistirin.")
    return f"{veri}.{b64(ham_imza(r.stdout))}"


def istek(tok, yol, govde=None):
    q = urllib.request.Request(API + yol, data=json.dumps(govde).encode() if govde else None,
                               headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(q, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 401:
            dur("Apple anahtari kabul etmedi (401). ASC_KEY_ID, ASC_ISSUER_ID ve ASC_KEY_P8 ayni anahtara ait olmali.")
        dur(f"Apple yaniti {e.code}: " + " ".join(e.read().decode(errors="replace").split())[:600])


def main(p8, paket):
    tok, f = jeton(p8), urllib.parse.quote(paket)
    kayit = [k for k in istek(tok, f"bundleIds?filter[identifier]={f}&limit=200")["data"] if k["attributes"]["identifier"] == paket]
    if kayit:
        k = kayit[0]
        print("Paket kimligi kayitli:", paket)
    else:
        k = istek(tok, "bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": paket, "name": "Uyandirma Dedeyi", "platform": "IOS"}}})["data"]
        print("::notice::Paket kimligi kaydedildi: " + paket)
    if not os.environ.get("TEAM_ID"):
        takim = k["attributes"].get("seedId")
        if not takim:
            dur("Team ID bulunamadi. TEAM_ID sirrini elle ekleyin.")
        with open(os.environ["GITHUB_ENV"], "a") as g:
            g.write(f"TEAM_ID={takim}\n")
    if not any(a["attributes"]["bundleId"] == paket for a in istek(tok, f"apps?filter[bundleId]={f}")["data"]):
        dur(f"App Store Connect'te uygulama kaydi yok. Apps, New App: iOS, Turkish, Bundle ID {paket}. Sonra bu akisi yeniden calistirin.")
    print("Uygulama kaydi bulundu.")


if __name__ == "__main__":
    main(*sys.argv[1:3])
