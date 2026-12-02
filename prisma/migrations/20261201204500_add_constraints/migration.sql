-- El email debe ser único también en la base de datos (no solo en la app).
ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE ("email");

-- Respaldo a nivel DB para que el stock nunca quede negativo.
ALTER TABLE "productos" ADD CONSTRAINT "productos_stock_no_negativo" CHECK ("stock" >= 0);
