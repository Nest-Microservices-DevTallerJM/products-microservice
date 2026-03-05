import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma.service';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crea un nuevo producto en la base de datos.
   *
   * Este método recibe un DTO con la información del producto
   * y lo persiste utilizando Prisma ORM.
   *
   * @param createProductDto Objeto con los datos necesarios para crear el producto.
   * @returns El producto recién creado.
   */
  async create(createProductDto: CreateProductDto) {
    const product = await this.prisma.product.create({
      data: createProductDto,
    });
    return product;
  }

  /**
   * Obtiene la lista paginada de productos.
   *
   * Este método calcula el total de registros en la base de datos,
   * determina la última página disponible según el límite enviado
   * y retorna la información paginada junto con metadata.
   *
   * @param paginationDto Objeto que contiene el número de página y el límite de registros por página.
   * @returns Un objeto con:
   *  - meta: información de paginación (total de registros, página actual y última página).
   *  - data: listado de productos según la paginación.
   */
  async findAll(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;

    const totalPages = await this.prisma.product.count({});
    const lastPage = Math.ceil(totalPages / limit);

    return {
      meta: {
        total: totalPages,
        page: page,
        lastPage: lastPage,
      },
      data: await this.prisma.product.findMany({
        skip: (page - 1) * limit,
        take: limit,
        where: {
          available: true,
        },
      }),
    };
  }

  /**
   * Obtiene un producto por su identificador único.
   *
   * Este método consulta la base de datos utilizando Prisma ORM
   * para buscar un producto por su `id`. Si el producto no existe,
   * lanza una excepción `NotFoundException`.
   *
   * @param id Identificador único del producto a consultar.
   * @throws NotFoundException Si no se encuentra un producto con el `id` proporcionado.
   * @returns El producto encontrado.
   */
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id, available: true },
    });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return product;
  }

  /**
   * Actualiza los datos de un producto existente.
   *
   * Este método primero valida que el producto exista y luego
   * aplica los cambios enviados en el DTO mediante Prisma ORM.
   *
   * @param id Identificador único del producto a actualizar.
   * @param updateProductDto Objeto con los campos a actualizar del producto.
   * @throws NotFoundException Si no se encuentra un producto con el `id` proporcionado.
   * @returns El producto actualizado.
   */
  async update(id: number, updateProductDto: UpdateProductDto) {
    const { id: __, ...dataBody } = updateProductDto;

    await this.findOne(id);

    const product = await this.prisma.product.update({
      data: dataBody,
      where: { id },
    });

    return product;
  }

  /**
   * Elimina de forma lógica un producto de la base de datos por su identificador único.
   *
   * Este método utiliza Prisma ORM para actualizar el registro correspondiente
   * al `id` proporcionado. Si el producto no existe, Prisma lanzará un error.
   *
   * @param id Identificador único del producto a eliminar.
   * @returns El producto eliminado.
   */
  async remove(id: number) {
    await this.findOne(id);

    const product = await this.prisma.product.update({
      data: { available: false },
      where: { id },
    });

    return product;
  }
}
