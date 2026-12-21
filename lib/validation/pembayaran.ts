import { z } from "zod";

export const hargaPaketSchema = z.number().finite().nonnegative();
export const hargaEceranSchema = z.number().finite().nonnegative();
