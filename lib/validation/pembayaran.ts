import { z } from "zod";

export const hargaPaketSchema = z.number().finite().nonnegative();
