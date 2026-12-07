import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./middlewares/error-handler";
import { workOrdersRouter } from "./modules/work-orders/work-orders.route";
import { diagnosticsRouter } from "./modules/diagnostics/diagnostics.route";
import { extraWorksRouter } from "./modules/extra-works/extra-works.route";
import { partsRouter } from "./modules/parts/parts.route";
import { qualityChecksRouter } from "./modules/quality-checks/quality-checks.route";
import { invoicesRouter } from "./modules/invoices/invoices.route";

const app = express();
const port = process.env.PORT || 8080;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(helmet());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (_request, response) => response.json({ status: "ok" }));
app.use("/api/work-orders", workOrdersRouter);
app.use("/api/diagnostics", diagnosticsRouter);
app.use("/api/extra-works", extraWorksRouter);
app.use("/api/parts", partsRouter);
app.use("/api/quality-checks", qualityChecksRouter);
app.use("/api/invoices", invoicesRouter);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
