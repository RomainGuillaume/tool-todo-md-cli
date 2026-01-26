import { assertEquals, assertNotEquals, assertExists } from "https://deno.land/std/testing/asserts.ts";
import { SQLiteConnector } from "./sqlite.connector.ts";

// Configuration de test
const TEST_DB_FILE = "./test_database.sqlite";

function getTestConfig() {
	return {
		client: "sqlite3" as const,
		connection: {
			filename: TEST_DB_FILE,
			debug: false,
		},
		useNullAsDefault: true,
		debug: false,
		pool: {
			min: 1,
			max: 3,
		},
	};
}

// Nettoyer la base de données avant les tests
async function cleanupDatabase() {
	try {
		await Deno.remove(TEST_DB_FILE);
	} catch {
		// Fichier n'existe pas, c'est bon
	}
}

Deno.test("Connexion et initialisation SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		// Test de santé
		const isHealthy = await connector.healthCheck();
		assertEquals(isHealthy, true, "La connexion doit être saine");

		console.log("✅ Test de connexion SQLite réussi");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Création et suppression de table", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		// Création de table
		await connector.createTableIfNotExists(
			"users",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      age INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    `
		);

		// Vérifie que la table existe
		const tables = await connector.query<{ name: string }>(
			"SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
		);

		assertEquals(tables.length, 1, "La table users doit exister");

		// Suppression de table
		await connector.dropTableIfExists("users");

		const tablesAfter = await connector.query<{ name: string }>(
			"SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
		);

		assertEquals(tablesAfter.length, 0, "La table users doit être supprimée");

		console.log("✅ Tests de création/suppression de table réussis");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Opérations CRUD SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		// Création de table
		await connector.createTableIfNotExists(
			"products",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      category TEXT
    `
		);

		// Test d'insertion
		const productId = await connector.insert(
			"INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)",
			["Laptop", 999.99, 10, "Electronics"]
		);

		assertNotEquals(productId, 0, "L'insertion doit retourner un ID");
		console.log(`✅ Insertion réussie avec ID: ${productId}`);

		// Test de sélection
		const products = await connector.query<{ id: number; name: string; price: number; stock: number }>(
			"SELECT id, name, price, stock FROM products WHERE id = ?",
			[productId]
		);

		assertEquals(products.length, 1, "Doit trouver un produit");
		assertEquals(products[0].name, "Laptop", "Le nom doit correspondre");
		assertEquals(products[0].price, 999.99, "Le prix doit correspondre");
		assertEquals(products[0].stock, 10, "Le stock doit correspondre");
		console.log("✅ Sélection réussie");

		// Test de première ligne
		const firstProduct = await connector.first<{ id: number; name: string }>(
			"SELECT id, name FROM products WHERE category = ?",
			["Electronics"]
		);

		assertEquals(firstProduct?.name, "Laptop", "first() doit retourner le bon produit");
		console.log("✅ first() réussi");

		// Test d'insertion avec retour
		const newProduct = await connector.insertAndReturn<{ id: number; name: string; price: number }>(
			"INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
			["Smartphone", 499.99, 25]
		);

		assertExists(newProduct, "L'insertion avec retour doit retourner un produit");
		assertEquals(newProduct?.name, "Smartphone", "Le nom du produit retourné doit correspondre");
		console.log("✅ insertAndReturn réussi");

		// Test de mise à jour
		const updateCount = await connector.update("UPDATE products SET price = ?, stock = ? WHERE id = ?", [
			949.99,
			8,
			productId,
		]);

		assertEquals(updateCount, 1, "Doit mettre à jour 1 ligne");
		console.log("✅ Mise à jour réussie");

		// Vérification de la mise à jour
		const updatedProduct = await connector.first<{ price: number; stock: number }>(
			"SELECT price, stock FROM products WHERE id = ?",
			[productId]
		);

		assertEquals(updatedProduct?.price, 949.99, "Le prix doit être mis à jour");
		assertEquals(updatedProduct?.stock, 8, "Le stock doit être mis à jour");

		// Test de suppression
		const deleteCount = await connector.delete("DELETE FROM products WHERE id = ?", [productId]);

		assertEquals(deleteCount, 1, "Doit supprimer 1 ligne");
		console.log("✅ Suppression réussie");

		// Vérification de la suppression
		const remainingProducts = await connector.query("SELECT * FROM products WHERE id = ?", [productId]);

		assertEquals(remainingProducts.length, 0, "Le produit doit être supprimé");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Transactions SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		// Création de table
		await connector.createTableIfNotExists(
			"orders",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'pending'
    `
		);

		await connector.createTableIfNotExists(
			"order_items",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    `
		);

		// Test de transaction réussie
		const result = await connector.transaction(async (trx) => {
			// Insertion dans la transaction
			const orderId = await trx.insert("INSERT INTO orders (customer_name, amount) VALUES (?, ?)", [
				"John Doe",
				1499.98,
			]);

			// Insertion multiple dans la transaction
			await trx.query("INSERT INTO order_items (order_id, product_name, quantity) VALUES (?, ?, ?)", [
				orderId,
				"Laptop",
				1,
			]);

			await trx.query("INSERT INTO order_items (order_id, product_name, quantity) VALUES (?, ?, ?)", [
				orderId,
				"Mouse",
				2,
			]);

			// Sélection dans la transaction
			const order = await trx.first<{ customer_name: string; amount: number }>(
				"SELECT customer_name, amount FROM orders WHERE id = ?",
				[orderId]
			);

			return { orderId, customerName: order?.customer_name, amount: order?.amount };
		});

		assertEquals(result.customerName, "John Doe", "La transaction doit avoir inséré la commande");
		assertEquals(result.amount, 1499.98, "Le montant doit être correct");
		console.log("✅ Transaction réussie");

		// Vérifie que tout a été persisté
		const orderItems = await connector.query<{ product_name: string; quantity: number }>(
			"SELECT product_name, quantity FROM order_items WHERE order_id = ?",
			[result.orderId]
		);

		assertEquals(orderItems.length, 2, "Doit avoir 2 items de commande");

		// Test de transaction avec rollback
		let rollbackError = null;
		try {
			await connector.transaction(async (trx) => {
				await trx.query("INSERT INTO orders (customer_name, amount) VALUES (?, ?)", ["Bad Customer", 0.0]);

				// Simule une erreur pour forcer le rollback
				throw new Error("Erreur simulée pour rollback");
			});
		} catch (error) {
			rollbackError = error;
		}

		assertEquals(rollbackError?.message, "Erreur simulée pour rollback", "L'erreur doit être propagée");

		// Vérifie que l'insertion a été rollback
		const badOrder = await connector.first("SELECT * FROM orders WHERE customer_name = ?", ["Bad Customer"]);

		assertEquals(badOrder, null, "La commande ne doit pas exister après rollback");
		console.log("✅ Rollback réussi");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Batch operations SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		await connector.createTableIfNotExists(
			"logs",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      level TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    `
		);

		// Exécute un batch d'opérations
		await connector.batch([
			{ sql: "INSERT INTO logs (message, level) VALUES (?, ?)", params: ["Démarrage application", "INFO"] },
			{ sql: "INSERT INTO logs (message, level) VALUES (?, ?)", params: ["Chargement configuration", "DEBUG"] },
			{ sql: "INSERT INTO logs (message, level) VALUES (?, ?)", params: ["Connexion base de données", "INFO"] },
			{ sql: "UPDATE logs SET level = ? WHERE message LIKE ?", params: ["WARNING", "%application%"] },
		]);

		// Vérifie que tout a été exécuté
		const logs = await connector.query<{ message: string; level: string }>(
			"SELECT message, level FROM logs ORDER BY id"
		);

		assertEquals(logs.length, 3, "Doit avoir 3 logs");
		assertEquals(logs[0].level, "WARNING", "Le premier log doit être mis à jour en WARNING");

		console.log("✅ Batch operations réussies");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Gestion du pool de connexions SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		await connector.createTableIfNotExists(
			"test_data",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      value TEXT NOT NULL
    `
		);

		// Test de multiples requêtes simultanées
		const promises = [];

		for (let i = 0; i < 10; i++) {
			promises.push(connector.insert("INSERT INTO test_data (value) VALUES (?)", [`Valeur ${i}`]));
		}

		const results = await Promise.all(promises);
		assertEquals(results.length, 10, "Toutes les insertions doivent réussir");
		console.log(`✅ ${results.length} insertions simultanées réussies`);

		// Compte le nombre total d'entrées
		const countResult = await connector.first<{ count: number }>("SELECT COUNT(*) as count FROM test_data");

		assertEquals(countResult?.count, 10, "Doit avoir 10 entrées");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

Deno.test("Types de données SQLite", async () => {
	await cleanupDatabase();

	const connector = new SQLiteConnector(getTestConfig());

	try {
		await connector.initialize();

		await connector.createTableIfNotExists(
			"data_types",
			`
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      int_value INTEGER,
      real_value REAL,
      text_value TEXT,
      blob_value BLOB,
      null_value TEXT,
      bool_value INTEGER,
      date_value TEXT
    `
		);

		// Insertion de différents types de données
		const testDate = new Date().toISOString();
		const testBlob = new TextEncoder().encode("Binary data");

		const insertId = await connector.insert(
			`INSERT INTO data_types (
        int_value, real_value, text_value, 
        bool_value, date_value
      ) VALUES (?, ?, ?, ?, ?)`,
			[42, 3.14159, "Hello SQLite", 1, testDate]
		);

		// Récupération et vérification
		const data = await connector.first<{
			int_value: number;
			real_value: number;
			text_value: string;
			bool_value: number;
			date_value: string;
		}>("SELECT int_value, real_value, text_value, bool_value, date_value FROM data_types WHERE id = ?", [insertId]);

		assertEquals(data?.int_value, 42, "Valeur entière doit être correcte");
		assertEquals(data?.real_value, 3.14159, "Valeur réelle doit être correcte");
		assertEquals(data?.text_value, "Hello SQLite", "Texte doit être correct");
		assertEquals(data?.bool_value, 1, "Booléen doit être correct");
		assertEquals(data?.date_value, testDate, "Date doit être correcte");

		console.log("✅ Tests des types de données réussis");
	} finally {
		await connector.destroy();
		await cleanupDatabase();
	}
});

// Lancement des tests
if (import.meta.main) {
	console.log("🚀 Démarrage des tests Knex SQLite Deno Connector...\n");

	// Nettoyer avant de commencer
	await cleanupDatabase();

	console.log("📁 Base de données de test: test_database.sqlite\n");

	console.log("Pour exécuter les tests:");
	console.log("   deno test --allow-read --allow-write --allow-net test_knex_sqlite.ts\n");

	console.log("Pour exécuter un test spécifique:");
	console.log(
		'   deno test --allow-read --allow-write --allow-net test_knex_sqlite.ts -n "Opérations CRUD SQLite"\n'
	);

	// Exécute tous les tests
	try {
		await cleanupDatabase();
		console.log("🧹 Base de données nettoyée");
	} catch (error) {
		console.log("ℹ️  Aucune base de données à nettoyer");
	}
}
