import { app } from "@azure/functions";
import { handleCepRequest } from "../lib/cep-handler.js";

app.http("cep", {
  methods: ["POST"],
  authLevel: "anonymous",
  handler: (request) => handleCepRequest(request),
});
