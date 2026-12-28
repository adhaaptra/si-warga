import { expect, test } from "vitest";
import { samar } from "@/lib/samar";

test("menyamarkan NIK dan nomor KK dengan 4 digit depan dan belakang", () => {
  expect(samar("9900000000000001")).toBe("9900********0001");
  expect(samar("9900000000001151")).toBe("9900********1151");
});

test("NIK kosong tampil sebagai belum terbit", () => {
  expect(samar(null)).toBe("(belum terbit)");
  expect(samar("")).toBe("(belum terbit)");
});
