import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { UpdatePedidoDto } from './dto/update-pedido.dto.js';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.pedido.findMany({
      include: {
        producto: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.pedido.findMany({
      where: { userId },
      include: { producto: true },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: { producto: true },
    });
    if (!pedido) {
      throw new NotFoundException('Pedido no encontrado');
    }
    return pedido;
  }

  create(userId: number, createPedidoDto: CreatePedidoDto) {
    return this.prisma.pedido.create({
      data: {
        userId,
        productoId: createPedidoDto.productoId,
        cantidad: createPedidoDto.cantidad,
      },
    });
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto) {
    return this.prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({ where: { id } });
      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }

      // Solo se puede cambiar el estado de un pedido pendiente: así no se
      // puede confirmar dos veces y descontar el stock dos veces.
      if (pedido.estado !== 'PENDIENTE') {
        throw new ConflictException('El pedido ya no está pendiente');
      }

      if (updatePedidoDto.estado === 'CONFIRMADO') {
        const producto = await tx.producto.findUnique({
          where: { id: pedido.productoId },
        });
        if (!producto) {
          throw new NotFoundException('Producto no encontrado');
        }
        if (producto.stock < pedido.cantidad) {
          throw new ConflictException('Stock insuficiente');
        }

        // UPDATE condicional: si otro request bajó el stock entre el SELECT y
        // acá, no se descuenta nada y se reporta el error.
        const resultado = await tx.producto.updateMany({
          where: { id: pedido.productoId, stock: { gte: pedido.cantidad } },
          data: { stock: { decrement: pedido.cantidad } },
        });
        if (resultado.count === 0) {
          throw new ConflictException('Stock insuficiente');
        }
      }

      return tx.pedido.update({
        where: { id },
        data: { estado: updatePedidoDto.estado },
      });
    });
  }
}
