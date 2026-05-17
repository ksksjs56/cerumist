import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import type { ChainId } from "../lib/chains";
import { DEFAULT_CHAIN } from "../lib/chains";
import type { WalletSession } from "../lib/tokenCore";
import {
  loadFavorites,
  loadHideMinor,
  loadLabels,
  loadRecipients,
} from "../lib/tokenCore";
import type { AddressLabel, Recipient } from "../lib/tokenCore";

export const themeAtom = atomWithStorage<"light" | "dark">("cerumist-theme", "light");

export const sessionAtom = atom<WalletSession | null>(null);

export const chainAtom = atomWithStorage<ChainId>(
  "cerumist-active-chain",
  (localStorage.getItem("cerumist-chain") as ChainId) || DEFAULT_CHAIN
);

export const favoritesAtom = atomWithStorage<string[]>("cerumist-fav-chains", loadFavorites());

export const hideMinorAtom = atomWithStorage<boolean>(
  "cerumist-hide-minor",
  loadHideMinor()
);

export const labelsAtom = atomWithStorage<AddressLabel[]>("cerumist-labels", loadLabels());

export const recipientsAtom = atomWithStorage<Recipient[]>(
  "cerumist-recipients",
  loadRecipients()
);

export const backupVerifiedAtom = atom(false);

export const toastAtom = atom<{ msg: string; type: "ok" | "err" | "info" } | null>(null);
