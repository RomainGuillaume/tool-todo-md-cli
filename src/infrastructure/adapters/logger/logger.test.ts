import { assertEquals, assertStringIncludes } from "@std/assert";
import { Logger } from "./logger.ts";
import { handlers } from "log";

class MemoryMockHandler extends handlers.ConsoleHandler {
	public static messages: string[] = [];

	public override log(msg: string, ...args: any[]) {
		MemoryMockHandler.messages.push(msg);
	}
}

function setupTest(): void {
	Logger.initialize({
		handlers: {
			console: new MemoryMockHandler("DEBUG", {
				formatter: Logger.getDefaultFormatter(),
			}),
		},
		loggers: {
			test: {
				level: "DEBUG",
				handlers: ["console"],
			},
			test2: {
				level: "DEBUG",
				handlers: ["console"],
			},
			test3: {
				level: "DEBUG",
				handlers: ["console"],
			},
		},
	});
}

function teardownTest() {
	MemoryMockHandler.messages = [];
}

Deno.test("Logger - should create an instance with default values", () => {
	setupTest();
	try {
		const logger = new Logger("test");

		assertEquals(logger instanceof Logger, true);
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log a debug message", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test debug message";

		logger.debug(testMessage);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "DEBUG");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log an info message", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test info message";

		logger.info(testMessage);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "INFO");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log a warn message", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test warn message";

		logger.warn(testMessage);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "WARNING");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log an error message with an error", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test error message";
		const testError = new Error("Test error");

		logger.error(testMessage, testError);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "ERROR");
		assertStringIncludes(MemoryMockHandler.messages[0], testError.message);
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log an error message without an error", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test error message without error";

		logger.error(testMessage);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "ERROR");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should log a critical message with an error", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test critical message";
		const testError = new Error("Test critical error");

		logger.critical(testMessage, testError);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "CRITICAL");
		assertStringIncludes(MemoryMockHandler.messages[0], testError.message);
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should include context in the logs", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test message with context";
		const context = { userId: 123, action: "login" };

		logger.info(testMessage, context);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], "context:");
		assertStringIncludes(MemoryMockHandler.messages[0], '"userId":123');
		assertStringIncludes(MemoryMockHandler.messages[0], '"action":"login"');
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should include base context", () => {
	setupTest();
	try {
		const baseContext = { service: "auth-service", version: "1.0.0" };
		const logger = new Logger("test", baseContext);
		const testMessage = "Test message with base context";

		logger.info(testMessage);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], '"service":"auth-service"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"version":"1.0.0"');
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should merge base context and specific context", () => {
	setupTest();
	try {
		const baseContext = { service: "auth-service", version: "1.0.0" };
		const logger = new Logger("test", baseContext);
		const testMessage = "Test message with merged context";
		const specificContext = { userId: 456, action: "logout" };

		logger.info(testMessage, specificContext);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], '"service":"auth-service"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"version":"1.0.0"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"userId":456');
		assertStringIncludes(MemoryMockHandler.messages[0], '"action":"logout"');
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should create a new logger with additional context", () => {
	setupTest();
	try {
		const baseContext = { service: "auth-service" },
			logger = new Logger("test", baseContext),
			additionalContext = { userId: 789 },
			contextualLogger = logger.withContext(additionalContext);

		logger.info("Original logger message");
		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], '"service":"auth-service"');
		assertStringIncludes(MemoryMockHandler.messages[0], "Original logger message");

		MemoryMockHandler.messages = [];

		contextualLogger.info("Contextual logger message");
		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], '"service":"auth-service"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"userId":789');
		assertStringIncludes(MemoryMockHandler.messages[0], "Contextual logger message");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should format the message with a timestamp", () => {
	setupTest();
	try {
		const logger = new Logger("test"),
			testMessage = "Test timestamp message",
			before = new Date();

		logger.info(testMessage);

		const after = new Date();
		assertEquals(MemoryMockHandler.messages.length, 1);

		const logLine = MemoryMockHandler.messages[0];
		const timestampMatch = logLine.match(/(.*?)\s\[/);
		assertEquals(timestampMatch !== null, true);

		if (timestampMatch && timestampMatch[1]) {
			const timestamp = new Date(timestampMatch[1].replace(/\x1B\[[0-9;]*[mGK]/g, ""));
			assertEquals(timestamp >= before && timestamp <= after, true);
		}
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should include the stack trace for errors", () => {
	setupTest();
	try {
		const logger = new Logger("test"),
			testMessage = "Test error stack trace",
			testError = new Error("Test error with stack");

		logger.error(testMessage, testError);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], "error:");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should handle complex objects in the context", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const testMessage = "Test complex context";
		const complexContext = {
			user: {
				id: 123,
				profile: {
					name: "John",
					preferences: { theme: "dark" },
				},
			},
			tags: ["auth", "login"],
			metadata: null,
		};

		logger.debug(testMessage, complexContext);

		assertEquals(MemoryMockHandler.messages.length, 1);
		assertStringIncludes(MemoryMockHandler.messages[0], testMessage);
		assertStringIncludes(MemoryMockHandler.messages[0], '"id":123');
		assertStringIncludes(MemoryMockHandler.messages[0], '"name":"John"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"theme":"dark"');
		assertStringIncludes(MemoryMockHandler.messages[0], '"tags":["auth","login"]');
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should work with different logger names", () => {
	setupTest();
	try {
		const logger1 = new Logger("test");
		const logger2 = new Logger("test2");

		logger1.info("Message from logger1");
		logger2.info("Message from logger2");

		assertEquals(MemoryMockHandler.messages.length, 2);
		assertStringIncludes(MemoryMockHandler.messages[0], "Message from logger1");
		assertStringIncludes(MemoryMockHandler.messages[1], "Message from logger2");
	} finally {
		teardownTest();
	}
});

Deno.test("Logger - should perform correctly with multiple logs", () => {
	setupTest();
	try {
		const logger = new Logger("test");
		const startTime = Date.now();
		const logCount = 100;

		for (let i = 0; i < logCount; i++) {
			logger.info(`Performance test message ${i}`, { index: i });
		}

		const duration = Date.now() - startTime;

		assertEquals(MemoryMockHandler.messages.length, logCount);

		assertEquals(duration < 2000, true, `Performance test took too long: ${duration}ms`);
	} finally {
		teardownTest();
	}
});
