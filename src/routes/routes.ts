import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from "express";
import { Router } from "express";
import CheckConnectionDb from "../database/check-connection";
import SchoolController from "../controllers/school.controller";
import UserController from "../controllers/user.controller";
import GuideDogController from "../controllers/guide-dog.controller";
import MedicationController from "../controllers/medication.controller";
import GuideDogTransferController from "../controllers/guide_dog_transfers.controller";
import MedicalConsultationController from "../controllers/medical-consultation.controller";
import { errorHandler } from "../middlewares/errorHandler";
import LoginController from "../controllers/login.controller";
import { authMiddleware } from "../middlewares/auth";
import { requireRole } from "../middlewares/require-role";
import { Role } from "../models/types/roles";

const router = Router();
const onlyAdmin = requireRole(Role.ADMIN);
const adminOrSchool = requireRole(Role.ADMIN, Role.SCHOOL_USER);
const schoolController = new SchoolController();
const userController = new UserController();
const guideController = new GuideDogController();
const medicationController = new MedicationController();
const medicalConsultationController = new MedicalConsultationController();
const guideDogTransferController = new GuideDogTransferController();
const loginController = new LoginController();

// Test's route
router.get("/", (req: Request, res: Response) => {
  res.status(200).json({ status: "🐶 HealthyDog API funcionando!" });
});

router.get("/status", CheckConnectionDb.testConnection);

// School's routes

router.get(
  "/school/all/:status",
  authMiddleware,
  schoolController.getSchools.bind(schoolController),
);

router.get(
  "/school/:id",
  authMiddleware,
  schoolController.getSchoolById.bind(schoolController),
);
router.patch(
  "/school/:id",
  authMiddleware,
  adminOrSchool,
  schoolController.updateSchool.bind(schoolController),
);

router.post(
  "/school",
  authMiddleware,
  onlyAdmin,
  schoolController.create.bind(schoolController),
);
router.delete(
  "/school/:id",
  authMiddleware,
  onlyAdmin,
  schoolController.deleteSchool.bind(schoolController),
);

// User's routes
router.get(
  "/user/all/:status",
  authMiddleware,
  adminOrSchool,
  userController.getUsers.bind(userController),
);
router.get(
  "/user/:id",
  authMiddleware,
  userController.getUserById.bind(userController),
);
router.post(
  "/user",
  authMiddleware,
  adminOrSchool,
  userController.createUser.bind(userController),
);
router.patch(
  "/user/:id",
  authMiddleware,
  userController.updateUser.bind(userController),
);
router.delete(
  "/user/:id",
  authMiddleware,
  adminOrSchool,
  userController.deleteUser.bind(userController),
);

// Guide dog's routes

router.get(
  "/guidedog/all/:status",
  authMiddleware,
  guideController.getGuideDogs.bind(guideController),
);
router.get(
  "/guidedog/:id",
  authMiddleware,
  guideController.getGuideDogById.bind(guideController),
);
router.post(
  "/guidedog",
  authMiddleware,
  adminOrSchool,
  guideController.createGuideDog.bind(guideController),
);
router.patch(
  "/guidedog/:id",
  authMiddleware,
  adminOrSchool,
  guideController.updateGuideDog.bind(guideController),
);
router.delete(
  "/guidedog/:id",
  authMiddleware,
  adminOrSchool,
  guideController.deleteGuideDog.bind(guideController),
);

// Medication's routes
router.post(
  "/medication",
  authMiddleware,
  medicationController.createMedication.bind(medicationController),
);
router.get(
  "/medication/all",
  authMiddleware,
  medicationController.getAllMedications.bind(medicationController),
);
router.get(
  "/medication/:id",
  authMiddleware,
  medicationController.getMedicationById.bind(medicationController),
);
router.patch(
  "/medication/:id",
  authMiddleware,
  medicationController.updateMedication.bind(medicationController),
);
router.delete(
  "/medication/:id",
  authMiddleware,
  adminOrSchool,
  medicationController.deleteMedication.bind(medicationController),
);

// Medical consultation's routes
router.post(
  "/medical-consultation",
  authMiddleware,
  medicalConsultationController.create.bind(medicalConsultationController),
);
router.get(
  "/medical-consultation/all",
  authMiddleware,
  medicalConsultationController.getMedicalConsultations.bind(
    medicalConsultationController,
  ),
);
router.get(
  "/medical-consultation/:id",
  authMiddleware,
  medicalConsultationController.getMedicalConsultationById.bind(
    medicalConsultationController,
  ),
);
router.patch(
  "/medical-consultation/:id",
  authMiddleware,
  medicalConsultationController.updateMedicalConsultation.bind(
    medicalConsultationController,
  ),
);
router.delete(
  "/medical-consultation/:id",
  authMiddleware,
  adminOrSchool,
  medicalConsultationController.deleteMedicalConsultation.bind(
    medicalConsultationController,
  ),
);

// Guide dog transfers' routes
router.post(
  "/guide-dog-transfers",
  authMiddleware,
  adminOrSchool,
  guideDogTransferController.create.bind(guideDogTransferController),
);
router.get(
  "/guide-dog-transfers/all",
  authMiddleware,
  guideDogTransferController.getGuideDogTransfers.bind(
    guideDogTransferController,
  ),
);
router.get(
  "/guide-dog-transfers/:id",
  authMiddleware,
  guideDogTransferController.getGuideDogTransferById.bind(
    guideDogTransferController,
  ),
);
router.patch(
  "/guide-dog-transfers/:id",
  authMiddleware,
  adminOrSchool,
  guideDogTransferController.updateGuideDogTransfer.bind(
    guideDogTransferController,
  ),
);
router.delete(
  "/guide-dog-transfers/:id",
  authMiddleware,
  adminOrSchool,
  guideDogTransferController.deleteGuideDogTransfer.bind(
    guideDogTransferController,
  ),
);

// Login route
router.post("/login", loginController.login.bind(loginController));
router.post("/logout", loginController.logout.bind(loginController));
router.get("/me", authMiddleware, loginController.me.bind(loginController));

router.use(errorHandler);
// router.use(
//   (
//     err: ErrorRequestHandler,
//     req: Request,
//     res: Response,
//     next: NextFunction,
//   ) => {
//     res.status(500).json({ mensagem: "Algo deu errado!" });
//     console.error(err);
//   },
// );

export { router };
