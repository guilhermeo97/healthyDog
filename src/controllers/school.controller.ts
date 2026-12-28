import type { NextFunction, Request, Response } from "express";
import SchoolModel from "../models/school.model";
import type { School } from "../models/types/school";
import CreateSchoolDto from "./dto/create-school.dto";
import { validate } from "class-validator";
import UpdateSchoolDto from "./dto/update-school.dto";
import { Role } from "../models/types/roles";
import {
  canAccessSchool,
  forbidden,
  schoolFilter,
} from "../services/access.service";

export default class SchoolController {
  schoolModel: SchoolModel;
  constructor() {
    this.schoolModel = new SchoolModel();
  }

  async create(req: Request, res: Response, next: NextFunction) {
    /*
      Receber os dados da escola do corpo da requisição
      Validar os dados recebidos
        Se inválidos, retornar erro 400 com mensagens de validação
      Chamar o método create do modelo de escola para inserir os dados no banco
      Retornar a escola criada com status 201 ou um erro apropriado
    */

    try {
      const { name, cnpj, email, phone, address } = req.body;
      const dto = new CreateSchoolDto(name, cnpj, email, phone, address);
      const valid = await validate(dto).then((errors) => {
        if (errors.length > 0) {
          const messages = errors
            .map((error) => Object.values(error.constraints || {}))
            .flat();
          return res.status(400).json({ errors: messages });
        }
      });
      if (valid) return valid;
      const school: School = {
        name: dto.name,
        cnpj: dto.cnpj,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        state: true,
        created: new Date(),
      };
      const createSchool = await this.schoolModel.create(school);
      if (!createSchool) {
        return res
          .status(404)
          .json({ message: "School not found after creation" });
      }
      return res.status(201).json(createSchool);
    } catch (error) {
      next(error);
    }
  }

  async getSchoolById(req: Request, res: Response, next: NextFunction) {
    /*
      Receber o ID da escola dos parâmetros da requisição
      Validar o ID recebido
        Se inválido, retornar erro 400
      Chamar o método getId do modelo de escola para buscar a escola no banco
        Se nenhuma escola for encontrada, retornar status 404
      Retornar a escola encontrada com status 200 ou um erro apropriado
    */

    try {
      const id = Number(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      if (!canAccessSchool(req.currentUser!, id)) {
        return forbidden(res);
      }
      const findSchool = await this.schoolModel.getId(id);
      if (!findSchool) {
        return res.status(200).json([]);
      }
      return res.status(200).json(findSchool);
    } catch (error) {
      next(error);
    }
  }

  async getSchools(req: Request, res: Response, next: NextFunction) {
    /*
      Receber o status das escolas dos parâmetros da requisição
      Validar o status recebido
        Se inválido, retornar erro 400
      Chamar o método getAll do modelo de escola para buscar as escolas no banco
        Se nenhuma escola for encontrada, retornar status 404
      Retornar as escolas encontradas com status 200 ou um erro apropriado
    */

    try {
      const status = Number(req.params.status);
      if (status !== 1 && status !== 0 && status !== 3) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const findSchools = await this.schoolModel.getAll(
        status,
        schoolFilter(req.currentUser!),
      );
      return res.status(200).json(findSchools);
    } catch (error) {
      next(error);
    }
  }

  async updateSchool(req: Request, res: Response, next: NextFunction) {
    /*
      Receber o ID da escola dos parâmetros da requisição
        Se inválido, retornar erro 400
      Receber os dados atualizados da escola do corpo da requisição
        Se inválidos, retornar erro 400 com mensagens de validação
      Validar o ID e os dados recebidos
      Chamar o método update do modelo de escola para atualizar os dados no banco
        Se nenhuma escola for atualizada, retornar status 404
      Retornar a escola atualizada com status 200 ou um erro apropriado
    */

    try {
      const id = Number(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      const { name, cnpj, email, phone, address, state } = req.body;
      const dto = new UpdateSchoolDto(name, cnpj, email, phone, address, state);
      const valid = await validate(dto).then((errors) => {
        if (errors.length > 0) {
          const messages = errors
            .map((error) => Object.values(error.constraints || {}))
            .flat();
          return res.status(400).json({ errors: messages });
        }
      });
      if (valid) return valid;
      const currentUser = req.currentUser!;
      // Só o admin ativa ou desativa escolas
      if (
        !canAccessSchool(currentUser, id) ||
        (currentUser.role !== Role.ADMIN && dto.state !== null)
      ) {
        return forbidden(res);
      }
      const school: Partial<School> = {
        id,
        name: dto.name,
        cnpj: dto.cnpj,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        state: dto.state,
      };
      const updateSchool = await this.schoolModel.update(school);
      if (!updateSchool) {
        return res.status(404).json({ message: "School not found" });
      }
      return res.status(200).json(updateSchool);
    } catch (error) {
      next(error);
    }
  }

  async deleteSchool(req: Request, res: Response, next: NextFunction) {
    /*
      Receber o ID da escola dos parâmetros da requisição
      Validar o ID recebido
        Se inválido, retornar erro 400
      Chamar o método delete do modelo de escola para remover a escola do banco
        Se nenhuma escola for deletada, retornar erro 404
      Retornar status 204 se a exclusão for bem-sucedida ou um erro apropriado
    */

    try {
      const id = Number(req.params.id);
      if (!id || id <= 0 || isNaN(id)) {
        return res.status(400).json({ message: "Invalid ID" });
      }
      const deleteResult = await this.schoolModel.delete(id);
      if (!deleteResult) {
        return res
          .status(404)
          .json({ message: "School not found or could not be deleted" });
      }
      return res.status(204).json();
    } catch (error) {
      next(error);
    }
  }
}
