-- CreateTable
CREATE TABLE "school_years" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "periodes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "yearId" TEXT NOT NULL,
    "n" INTEGER NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    CONSTRAINT "periodes_yearId_fkey" FOREIGN KEY ("yearId") REFERENCES "school_years" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pauses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "yearId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "from" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    CONSTRAINT "pauses_yearId_fkey" FOREIGN KEY ("yearId") REFERENCES "school_years" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "examens" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "yearId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "approx" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "examens_yearId_fkey" FOREIGN KEY ("yearId") REFERENCES "school_years" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "periodes_yearId_idx" ON "periodes"("yearId");

-- CreateIndex
CREATE UNIQUE INDEX "periodes_yearId_n_key" ON "periodes"("yearId", "n");

-- CreateIndex
CREATE INDEX "pauses_yearId_idx" ON "pauses"("yearId");

-- CreateIndex
CREATE INDEX "examens_yearId_idx" ON "examens"("yearId");

-- CreateIndex
CREATE UNIQUE INDEX "examens_yearId_slug_key" ON "examens"("yearId", "slug");
