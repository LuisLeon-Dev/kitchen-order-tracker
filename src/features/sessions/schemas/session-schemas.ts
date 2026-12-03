import { z } from "zod";

export const closeSessionSchema = z.object({
  sessionId: z.string().uuid("ID de jornada inválido."),
});

export type CloseSessionInput = z.infer<typeof closeSessionSchema>;
