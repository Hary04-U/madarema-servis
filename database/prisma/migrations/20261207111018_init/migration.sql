-- CreateEnum
CREATE TYPE "StavZakazky" AS ENUM ('REZERVOVANO', 'PRIJATO', 'CEKA_NA_DIAGNOSTIKU', 'CEKA_NA_SCHVALENI', 'CEKA_NA_DILY', 'OPRAVA_PROBIHA', 'CEKA_NA_KONTROLU', 'K_DOPRACOVANI', 'CEKA_NA_VYZVEDNUTI', 'DOKONCENO');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('TECHNIK', 'SKLADNIK', 'MECHANIK', 'KONTROLOR_MECHANIK', 'VEDOUCI_DILNY');

-- CreateEnum
CREATE TYPE "ZpusobSchvaleni" AS ENUM ('AUTOMATICKY', 'SMS', 'TELEFON');

-- CreateEnum
CREATE TYPE "StavSchvaleni" AS ENUM ('CEKA', 'SCHVALENO', 'ZAMITNUTO', 'CEKA_NA_TELEFON');

-- CreateEnum
CREATE TYPE "TypObjednavky" AS ENUM ('PREDOBJEDNAVKA', 'EXPRES');

-- CreateEnum
CREATE TYPE "StavDodani" AS ENUM ('OBJEDNANO', 'DODANO', 'VYDANO');

-- CreateEnum
CREATE TYPE "TypPolozky" AS ENUM ('PRACE', 'MATERIAL');

-- CreateEnum
CREATE TYPE "VysledekKontroly" AS ENUM ('V_PORADKU', 'VRACENO');

-- CreateEnum
CREATE TYPE "StavUhrady" AS ENUM ('NEUHRAZENO', 'UHRAZENO');

-- CreateTable
CREATE TABLE "Zakaznik" (
    "id" TEXT NOT NULL,
    "jmeno" TEXT NOT NULL,
    "prijmeni" TEXT NOT NULL,
    "telefon" TEXT NOT NULL,
    "email" TEXT,
    "ico" TEXT,
    "dic" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Zakaznik_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vozidlo" (
    "id" TEXT NOT NULL,
    "vin" TEXT NOT NULL,
    "spz" TEXT NOT NULL,
    "znacka" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "rokVyroby" INTEGER,
    "stavTachometru" INTEGER,

    CONSTRAINT "Vozidlo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Zakazka" (
    "id" TEXT NOT NULL,
    "cislo" TEXT NOT NULL,
    "zakaznikId" TEXT NOT NULL,
    "vozidloId" TEXT NOT NULL,
    "popisZavady" TEXT NOT NULL,
    "limitVicepraci" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "souhlasSms" BOOLEAN NOT NULL DEFAULT false,
    "podpis" TEXT,
    "typPozadavku" TEXT NOT NULL DEFAULT 'Oprava',
    "predobjednatDily" BOOLEAN NOT NULL DEFAULT false,
    "kontrolorRole" "Role" NOT NULL DEFAULT 'KONTROLOR_MECHANIK',
    "stav" "StavZakazky" NOT NULL DEFAULT 'REZERVOVANO',
    "prijatoAt" TIMESTAMP(3),
    "diagnostikaAt" TIMESTAMP(3),
    "opravaDokoncenaAt" TIMESTAMP(3),
    "kontrolaAt" TIMESTAMP(3),
    "uzavrenoAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Zakazka_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Viceprace" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "popis" TEXT NOT NULL,
    "odhadovanaCena" DOUBLE PRECISION NOT NULL,
    "kriticka" BOOLEAN NOT NULL DEFAULT false,
    "fotografie" TEXT,
    "zpusob" "ZpusobSchvaleni" NOT NULL,
    "stavSchvaleni" "StavSchvaleni" NOT NULL DEFAULT 'CEKA',
    "odeslanoAt" TIMESTAMP(3),
    "rozhodnutoAt" TIMESTAMP(3),
    "schvalil" TEXT,
    "poznamka" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Viceprace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DilObjednavka" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "kodDilu" TEXT NOT NULL,
    "nazev" TEXT NOT NULL,
    "mnozstvi" INTEGER NOT NULL DEFAULT 1,
    "typ" "TypObjednavky" NOT NULL,
    "stav" "StavDodani" NOT NULL DEFAULT 'OBJEDNANO',
    "cisloDodacihoListu" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DilObjednavka_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolozkaZakazky" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "typ" "TypPolozky" NOT NULL,
    "nazev" TEXT NOT NULL,
    "mnozstvi" DOUBLE PRECISION NOT NULL,
    "cena" DOUBLE PRECISION NOT NULL,
    "mechanik" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PolozkaZakazky_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KontrolaKvality" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "kontrolor" TEXT NOT NULL,
    "vysledek" "VysledekKontroly" NOT NULL,
    "checklist" TEXT NOT NULL,
    "poznamka" TEXT,
    "kontrolovanoAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KontrolaKvality_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Faktura" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "cisloDokladu" TEXT NOT NULL,
    "bezDph" DOUBLE PRECISION NOT NULL,
    "sDph" DOUBLE PRECISION NOT NULL,
    "stavUhrady" "StavUhrady" NOT NULL DEFAULT 'NEUHRAZENO',
    "vystavenaAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uhrazenaAt" TIMESTAMP(3),

    CONSTRAINT "Faktura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditZaznam" (
    "id" TEXT NOT NULL,
    "zakazkaId" TEXT NOT NULL,
    "udalost" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "provedl" TEXT NOT NULL,
    "cas" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditZaznam_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Zakaznik_email_key" ON "Zakaznik"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Vozidlo_vin_key" ON "Vozidlo"("vin");

-- CreateIndex
CREATE UNIQUE INDEX "Vozidlo_spz_key" ON "Vozidlo"("spz");

-- CreateIndex
CREATE UNIQUE INDEX "Zakazka_cislo_key" ON "Zakazka"("cislo");

-- CreateIndex
CREATE INDEX "Zakazka_stav_idx" ON "Zakazka"("stav");

-- CreateIndex
CREATE UNIQUE INDEX "Faktura_zakazkaId_key" ON "Faktura"("zakazkaId");

-- CreateIndex
CREATE UNIQUE INDEX "Faktura_cisloDokladu_key" ON "Faktura"("cisloDokladu");

-- CreateIndex
CREATE INDEX "AuditZaznam_zakazkaId_cas_idx" ON "AuditZaznam"("zakazkaId", "cas");

-- AddForeignKey
ALTER TABLE "Zakazka" ADD CONSTRAINT "Zakazka_zakaznikId_fkey" FOREIGN KEY ("zakaznikId") REFERENCES "Zakaznik"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Zakazka" ADD CONSTRAINT "Zakazka_vozidloId_fkey" FOREIGN KEY ("vozidloId") REFERENCES "Vozidlo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Viceprace" ADD CONSTRAINT "Viceprace_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DilObjednavka" ADD CONSTRAINT "DilObjednavka_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolozkaZakazky" ADD CONSTRAINT "PolozkaZakazky_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KontrolaKvality" ADD CONSTRAINT "KontrolaKvality_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Faktura" ADD CONSTRAINT "Faktura_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditZaznam" ADD CONSTRAINT "AuditZaznam_zakazkaId_fkey" FOREIGN KEY ("zakazkaId") REFERENCES "Zakazka"("id") ON DELETE CASCADE ON UPDATE CASCADE;
