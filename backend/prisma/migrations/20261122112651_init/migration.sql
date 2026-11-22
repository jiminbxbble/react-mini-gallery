-- CreateTable
CREATE TABLE "memori" (
    "id" SERIAL NOT NULL,
    "judul" VARCHAR(100) NOT NULL,
    "tanggal" DATE NOT NULL,
    "kategori" TEXT NOT NULL,
    "jenis" TEXT NOT NULL,
    "gambar" TEXT NOT NULL DEFAULT '/images/pantai.jpg',
    "alt" TEXT NOT NULL,
    "deskripsi" VARCHAR(500) NOT NULL,
    "favorit" BOOLEAN NOT NULL DEFAULT false,
    "dibuatPada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diubahPada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "memori_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "memori_judul_tanggal_key" ON "memori"("judul", "tanggal");
