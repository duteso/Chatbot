import express from "express";
import homeController from "../controllers/homeController.js";

const router = express.Router();

const initWebRoute = (app) => {

    router.get("/", homeController.abcPage);

    router.post("/chat", homeController.handleChat);

    return app.use("/", router);
}

export default initWebRoute;