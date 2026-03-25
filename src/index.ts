import express from "express";
import { config } from "./config.js";
import { getIncomingTextMessage, verifyDiscordRequest } from "./discord.js";
import { generateReply } from "./gemini.js";

const app = express();

app.use(
  express.json({
    verify: (request, _response, buffer) => {
      (request as express.Request & { rawBody?: string }).rawBody = buffer.toString("utf8");
    }
  })
);

app.get("/", (_request, response) => {
  response.json({
    name: "discord-gemini-express-ts",
    status: "ok"
  });
});

app.post("/interactions", async (request, response) => {
  if (!verifyDiscordRequest(request)) {
    response.status(401).json({ error: "Invalid request signature" });
    return;
  }

  if (request.body?.type === 1) {
    response.status(200).json({ type: 1 });
    return;
  }

  try {
    const incoming = getIncomingTextMessage(request.body);

    if (!incoming) {
      response.status(200).json({
        type: 4,
        data: {
          content: "Please use the /chat command with a message."
        }
      });
      return;
    }

    console.log(
      `Incoming Discord command ${incoming.commandName} from ${incoming.username} (${incoming.from}): ${incoming.text}`
    );

    const reply = await generateReply(incoming.text);
    response.status(200).json({
      type: 4,
      data: {
        content: reply
      }
    });

    console.log(`Reply returned to ${incoming.username} (${incoming.from})`);
  } catch (error) {
    console.error("Interaction processing failed:", error);
    response.status(200).json({
      type: 4,
      data: {
        content: "I could not create a reply right now."
      }
    });
  }
});

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
