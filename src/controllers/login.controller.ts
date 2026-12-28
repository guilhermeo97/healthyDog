import UserModel from "../models/user.model";
import type { NextFunction, Request, Response } from "express";
import LoginDto from "./dto/login.dto";
import { validate } from "class-validator";
import type { Login } from "../models/types/login";
import { comparePassword } from "../utils/bcrypt";
import type { UserPayload } from "../models/types/user-payload";
import { JwtService } from "../services/jwt.service";
import { Role } from "../models/types/roles";
import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "../utils/cookies";

export default class LoginController {
  userModel: UserModel;
  constructor() {
    this.userModel = new UserModel();
  }

  async login(req: Request, res: Response, next: NextFunction) {
    /*
      Receber os dados de login (email e senha) do corpo da requisição
      Validar os dados recebidos
      Chamar o método findByEmail do modelo de usuário para buscar o usuário no banco
      Verificar se o usuário existe e se a senha está correta
      Retornar um token de autenticação ou um erro apropriado
    */
    try {
      const { email, password } = req.body;
      const dto = new LoginDto(email, password);
      const valid = await validate(dto).then((errors) => {
        if (errors.length > 0) {
          const messages = errors
            .map((error) => Object.values(error.constraints || {}))
            .flat();
          return res.status(400).json({ errors: messages });
        }
      });
      if (valid) return valid;
      const login: Login = { email, password };
      const foundUser = await this.userModel.getByEmail(login.email);
      if (!foundUser) {
        return res.status(404).json({ message: "User not found" });
      }
      const storedPassword = foundUser.password;
      if (!storedPassword) {
        return res.status(500).json({ message: "User password is missing" });
      }
      const isMatch = comparePassword(login.password, storedPassword);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid password" });
      }
      if (!foundUser.state) {
        return res.status(403).json({ message: "User is inactive" });
      }
      if (!foundUser.email || !foundUser.id || !foundUser.acessType) {
        return res.status(500).json({ message: "User data is incomplete" });
      }
      const userPayload: UserPayload = {
        userId: foundUser.id?.toString() || "",
        email: foundUser.email,
        role: foundUser.acessType as Role,
      };

      const token = JwtService.generateToken(userPayload);
      res.cookie(AUTH_COOKIE_NAME, token, {
        ...getAuthCookieOptions(),
        maxAge: 3600000, // 1 hora de validade
      });
      return res.status(200).json({ message: "Login successful" });
    } catch (error) {
      next(error);
    }
  }

  logout(req: Request, res: Response) {
    /*
      Remover o cookie de autenticação do navegador
      Retornar status 204, mesmo que o usuário já esteja deslogado
    */
    res.clearCookie(AUTH_COOKIE_NAME, getAuthCookieOptions());
    return res.status(204).end();
  }

  async me(req: Request, res: Response, next: NextFunction) {
    /*
      Ler o ID do usuário logado a partir do token já validado
      Buscar o usuário no banco para devolver os dados atuais
      Retornar o usuário com status 200 ou 401 se ele não existir ou estiver inativo
    */
    try {
      const user = await this.userModel.getId(Number(req.currentUser?.userId));
      if (!user || !user.state) {
        return res.status(401).json({ message: "User not found or inactive" });
      }
      return res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
}
