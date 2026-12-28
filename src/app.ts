import express from "express";
import dotenv from "dotenv";
import { router } from "../src/routes/routes";
import Database from "./database/database";
import helmet from "helmet";
import { JwtService } from "./services/jwt.service";

dotenv.config();

// Interrompe a inicialização se a chave dos tokens não estiver configurada
JwtService.getSecretKey();

const app = express();
const port = process.env.PORT || 3000;
app.use(helmet());
app.disable("x-powered-by");

// Banco de dados
async function consulta() {
  const c = await Database.query<any[]>("SELECT 1");
  console.log(
    c[0]["1"] === 1
      ? "Conexão com o banco de dados bem-sucedida!"
      : "Falha na conexão com o banco de dados.",
  );
}

consulta();

// Middlewares
app.use(express.json());

// Rotas centralizadas
app.use("/", router);

// Inicializa o servidor
app.listen(port, () => {
  console.log(`🚀 HealthyDog rodando na porta ${port}`);
});
