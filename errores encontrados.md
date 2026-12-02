# Errores que encontré

El README decía que había 10 bugs

## 1. El email no era único

Le puse @unique

## 2. El secreto del JWT estaba hardcodeado

Estaba como el token con 'secreto123'
Lo cambié para que lea process.env.JWT_SECRET

## 3. El guard solo decodificaba el token, no lo verificaba

jwt.decode(token) > jwt.verify(token, secret)

## 4. Cualquiera podía registrarse como ADMIN

CreateUserDto tenía el campo role

## 5. /users/me devolvía el hash de la contraseña

> select sin pasword

## 6. Cualquier usuario logueado podía modificar pedidos

> @UseGuards(RolesGuard) y @Roles('ADMIN')

## 7. Confirmaban pedidos sin chequear stock

> Agregué la validación antes de descontar y, si no alcanza

## 8. Un pedido se podía confirmar varias veces

mandar CONFIRMADO dos veces descontaba el stock dos veces.

## 9. El DELETE de productos tragaba los errores

> saqué un `catch

## 10. Condiciones de carrera en el inventario

dificl de explicar
