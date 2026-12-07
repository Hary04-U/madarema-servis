# Oprava vozidla na zakázku

Jednoduchý fullstack prototyp procesu servisu vozidel podle Ú5 a TO-BE. Aplikace obsahuje přepínání rolí, příjem zakázky, DMN triáž a schvalování víceprací, skladové pohyby, mechanický výkaz, výstupní kontrolu, fakturaci a auditní záznamy.

**Autoři:** Matouš Marciš, Daniel Řehák

## Požadavky

- Node.js a npm
- Docker Desktop (pro lokální PostgreSQL)

## Spuštění

Příkazy spouštějte z kořenové složky repozitáře. Každý krok aplikace spusťte v samostatném terminálu.

### 1. Databáze

```powershell
npm install
npm run db:up
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Prisma používá `database/.env`; backend používá `backend/.env`. V obou musí `DATABASE_URL` ukazovat na stejnou PostgreSQL databázi, například:

```dotenv
DATABASE_URL="postgresql://postgres:heslo123@localhost:5432/madarema-db?schema=public"
```

Lokální Docker databázi zastavíte příkazem `npm run db:down`. Demo záznamy lze znovu vytvořit pomocí `npm run prisma:reset-demo`; tento skript maže pouze čtyři zakázky s čísly `ZK-2026-038` až `ZK-2026-041` a následně je znovu vloží.

### 2. Backend

```powershell
npm run backend:dev
```

API běží na `http://localhost:8080`; kontrola dostupnosti je `http://localhost:8080/api/health`.

### 3. Frontend

```powershell
npm run frontend:dev
```

Vite vypíše lokální adresu, obvykle `http://localhost:5173`. API požadavky `/api` přeposílá na backend.

## Demo scénáře

1. **Příjem:** jako Servisní technik zvolte „Nová zakázka“, vyplňte zákazníka a vozidlo a potvrďte digitální podpis. U požadavku „Pravidelný servis“ systém spustí triáž a založí předobjednávku.
2. **Vícepráce:** jako Mechanik (tablet) otevřete zakázku, zapište diagnostiku a přidejte vícepráci. Nekritická práce v limitu se schválí automaticky; práce nad limit vytvoří SMS čekání. Fotografii lze přidat z tabletu nebo souboru.
3. **SMS a eskalace:** přepněte na Zákazník – SMS náhled a schvalte/odmítněte čekající položku. Alternativně jako technik použijte „Simulovat 30 min“ a zaznamenejte výsledek telefonátu.
4. **Díly:** jako Skladník potvrďte dodání dílu s e-dodacím listem a následně jej vydejte mechanikovi.
5. **Oprava a kontrola:** jako Mechanik doplňte výkaz a odešlete opravu ke kontrole. Jako Kontrolor kvality potvrďte checklist; „V pořádku“ vystaví fakturu, „Vrátit k dopracování“ fakturu nevystaví.
6. **Předání:** jako Servisní technik označte fakturu jako uhrazenou a zaznamenejte předání vozidla.

Demo data obsahují zakázky v průběhu opravy, čekající na SMS souhlas, čekající na kontrolu a čekající na díly.
