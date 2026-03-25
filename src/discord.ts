import crypto from "crypto";
import type { Request } from "express";
import { config } from "./config.js";

const DISCORD_PUBLIC_KEY_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

type DiscordInteractionOption = {
  name?: string;
  value?: string;
};

type DiscordInteractionData = {
  name?: string;
  options?: DiscordInteractionOption[];
};

type DiscordUser = {
  id?: string;
  username?: string;
};

type DiscordInteraction = {
  type?: number;
  data?: DiscordInteractionData;
  member?: {
    user?: DiscordUser;
  };
  user?: DiscordUser;
};

type RawBodyRequest = Request & {
  rawBody?: string;
};

function getDiscordPublicKey() {
  const publicKeyBytes = Buffer.from(config.discordPublicKey, "hex");
  const derKey = Buffer.concat([DISCORD_PUBLIC_KEY_PREFIX, publicKeyBytes]);

  return crypto.createPublicKey({
    key: derKey,
    format: "der",
    type: "spki"
  });
}

export function verifyDiscordRequest(request: RawBodyRequest): boolean {
  const signature = request.header("x-signature-ed25519");
  const timestamp = request.header("x-signature-timestamp");
  const rawBody = request.rawBody;

  if (!signature || !timestamp || !rawBody) {
    return false;
  }

  return crypto.verify(
    null,
    Buffer.from(timestamp + rawBody),
    getDiscordPublicKey(),
    Buffer.from(signature, "hex")
  );
}

export function getIncomingTextMessage(body: DiscordInteraction) {
  if (body.type !== 2) {
    return null;
  }

  const textOption = body.data?.options?.find((option) => option.name === "message");
  const text = textOption?.value?.trim();
  const user = body.member?.user ?? body.user;
  const from = user?.id;

  if (!from || !text) {
    return null;
  }

  return {
    from,
    text,
    username: user?.username ?? "unknown",
    commandName: body.data?.name ?? "unknown"
  };
}
