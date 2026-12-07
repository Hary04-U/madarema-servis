# Oprava vozidla na zakázku

Jednoduchý fullstack prototyp procesu servisu vozidel podle Ú5 a TO-BE. Aplikace obsahuje přepínání rolí, příjem zakázky, DMN triáž a schvalování víceprací, skladové pohyby, mechanický výkaz, výstupní kontrolu, fakturaci a auditní záznamy.

**Autoři:** Matouš Marciš, Daniel Řehák

## Architektura projektu

Projekt je řešen jako monorepo s `npm workspaces` v TypeScriptu:

- `backend/` – REST API v Node.js a Expressu (výchozí port `8080`), moduly domény, DMN rozhodovací logika (`Triaz_zakazky`, `Zpusob_schvaleni`), časová razítka a auditní záznamy.
- `database/` – databázová vrstva s **Prisma ORM** a **PostgreSQL** v Dockeru (`schema.prisma`, migrace, seed / ukázková data).
- `frontend/` – klientská aplikace (výchozí port `5173`) v **Reactu**, **Vite** a **Tailwind CSS** s přepínáním rolí (servisní technik, skladník, mechanik – tablet UI, kontrolor kvality, zákazník – simulace SMS odkazu).
- `shared/` – sdílené TypeScript typy, enumy, modely a validační schémata.

## Požadavky

- Node.js a npm
- Docker Desktop (pro lokální běh databáze PostgreSQL)

## Spuštění

Příkazy spouštějte z kořenové složky repozitáře. Každou sekci příkazů spusťte v samostatném terminálu.

### 1. Databáze

```
npm install
npm run db:up
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed
```

Lokální Docker databázi zastavíte příkazem `npm run db:down` a nebo pokud už ho máte vytvořený lze ho při zastavení spouštět opakovaně příkazem `npm run db:start`.

### 2. Backend

```
npm run backend:dev
```

### 3. Frontend

```
npm run frontend:dev
```

## Demo scénáře

1. **Příjem:** jako Servisní technik zvolte „Nová zakázka“, vyplňte zákazníka a vozidlo a potvrďte digitální podpis. U požadavku „Pravidelný servis“ systém spustí triáž a založí předobjednávku.
2. **Vícepráce:** jako Mechanik (tablet) otevřete zakázku, zapište diagnostiku a přidejte vícepráci. Nekritická práce v limitu se schválí automaticky; práce nad limit vytvoří SMS čekání. Fotografii lze přidat z tabletu nebo souboru.
3. **SMS a eskalace:** přepněte na Zákazník – SMS náhled a schvalte/odmítněte čekající položku. Alternativně jako technik použijte „Simulovat 30 min“ a zaznamenejte výsledek telefonátu.
4. **Díly:** jako Skladník potvrďte dodání dílu s e-dodacím listem a následně jej vydejte mechanikovi.
5. **Oprava a kontrola:** jako Mechanik doplňte výkaz a odešlete opravu ke kontrole. Jako Kontrolor kvality potvrďte checklist; „V pořádku“ vystaví fakturu, „Vrátit k dopracování“ fakturu nevystaví.
6. **Předání:** jako Servisní technik označte fakturu jako uhrazenou a zaznamenejte předání vozidla.

Demo data obsahují zakázky v průběhu opravy, čekající na SMS souhlas, čekající na kontrolu a čekající na díly.
