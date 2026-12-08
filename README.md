# Rozcestník

Lehká statická aplikace Vite + React + TypeScript. Přihlášení je sdílené přes cookies na společném hostu `michalzeidler.github.io`.

## Spuštění lokálně

1. Zkopírujte `.env.example` na `.env.local` a doplňte URL Supabase projektu a jeho veřejný `anon`/publishable klíč.
2. Spusťte `npm install`.
3. Spusťte `npm run dev -- --port PORT` s portem pro danou aplikaci: Skupiny `5173`, Classroom `5174`, Třídní služby `5175`. Cookies na `localhost` se sdílejí mezi porty.

Lokálně zapněte všechny tři aplikace, chcete-li ověřit přechod mezi nimi.

## Nasazení

GitHub Actions sestaví statický web při každém pushi na `main`. V repozitáři otevřete **Settings → Secrets and variables → Actions → Variables** a přidejte:

- `VITE_SUPABASE_URL` – Project URL z Supabase
- `VITE_SUPABASE_ANON_KEY` – veřejný anon/publishable klíč

Následně v **Settings → Pages** vyberte **Source: GitHub Actions**. Projekty a adresy jsou:

- `skupiny`: https://michalzeidler.github.io/skupiny/
- `classroom`: https://michalzeidler.github.io/classroom/
- `sluzby`: https://michalzeidler.github.io/sluzby/

## Supabase

Spusťte `supabase/schema.sql` v SQL Editoru sdíleného projektu `rozcestnik`. Základ úmyslně nenabízí veřejnou registraci; účty vytvořte v **Authentication → Users** nebo přes administraci.

V **Authentication → URL Configuration** nastavte Site URL na `https://michalzeidler.github.io/skupiny/` a přidejte do Redirect URLs:

```text
https://michalzeidler.github.io/skupiny/**
https://michalzeidler.github.io/classroom/**
https://michalzeidler.github.io/sluzby/**
http://localhost:5173/**
http://localhost:5174/**
http://localhost:5175/**
```

Klient ukládá session do JavaScript přístupných, host-only cookies s `Path=/`; cookies se proto sdílí mezi třemi cestami na stejném hostu. Nepřidávejte `Domain=github.io` (je to veřejná doména). Hodnota se dělí do menších cookies kvůli limitu jejich velikosti. Cookies nejsou `HttpOnly`, protože je čte browserový Supabase klient; nepoužívejte v aplikaci service-role klíč.
