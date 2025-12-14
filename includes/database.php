<?php
/**
 * Database Connection Class
 * Handles all database operations
 */

require_once __DIR__ . '/config.php';

class Database {
    private $conn;
    private $host = DB_HOST;
    private $db_name = DB_NAME;
    private $user = DB_USER;
    private $password = DB_PASS;
    private $port = DB_PORT;

    /**
     * Connect to database
     */
    public function connect() {
        try {
            // Create connection string
            $dsn = "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name;
            
            $this->conn = new PDO($dsn, $this->user, $this->password);
            
            // Set error mode to exception
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // Set charset to UTF-8
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            $this->conn->exec("SET CHARACTER SET utf8mb4");
            
            return $this->conn;
        } catch (PDOException $e) {
            // Log error
            error_log("Database Connection Error: " . $e->getMessage());
            die("Database connection failed. Please contact administrator.");
        }
    }

    /**
     * Get database connection
     */
    public function getConnection() {
        if (!$this->conn) {
            $this->connect();
        }
        return $this->conn;
    }

    /**
     * Execute prepared statement
     */
    public function execute($sql, $params = []) {
        try {
            $stmt = $this->getConnection()->prepare($sql);
            $stmt->execute($params);
            return $stmt;
        } catch (PDOException $e) {
            error_log("Execute Error: " . $e->getMessage());
            throw new Exception("Database error: " . $e->getMessage());
        }
    }

    /**
     * Get single row
     */
    public function getRow($sql, $params = []) {
        $stmt = $this->execute($sql, $params);
        return $stmt->fetch();
    }

    /**
     * Get all rows
     */
    public function getAll($sql, $params = []) {
        $stmt = $this->execute($sql, $params);
        return $stmt->fetchAll();
    }

    /**
     * Insert record
     */
    public function insert($table, $data) {
        try {
            $columns = array_keys($data);
            $values = array_values($data);
            $placeholders = array_fill(0, count($data), '?');

            $sql = "INSERT INTO " . $table . " (" . implode(',', $columns) . ") VALUES (" . implode(',', $placeholders) . ")";
            
            $this->execute($sql, $values);
            return $this->getConnection()->lastInsertId();
        } catch (Exception $e) {
            error_log("Insert Error: " . $e->getMessage());
            throw new Exception("Failed to insert record");
        }
    }

    /**
     * Update record
     */
    public function update($table, $data, $where) {
        try {
            $set = [];
            $params = [];

            foreach ($data as $key => $value) {
                $set[] = $key . " = ?";
                $params[] = $value;
            }

            $whereClause = [];
            foreach ($where as $key => $value) {
                $whereClause[] = $key . " = ?";
                $params[] = $value;
            }

            $sql = "UPDATE " . $table . " SET " . implode(',', $set) . " WHERE " . implode(' AND ', $whereClause);
            
            $this->execute($sql, $params);
            return true;
        } catch (Exception $e) {
            error_log("Update Error: " . $e->getMessage());
            throw new Exception("Failed to update record");
        }
    }

    /**
     * Delete record
     */
    public function delete($table, $where) {
        try {
            $whereClause = [];
            $params = [];

            foreach ($where as $key => $value) {
                $whereClause[] = $key . " = ?";
                $params[] = $value;
            }

            $sql = "DELETE FROM " . $table . " WHERE " . implode(' AND ', $whereClause);
            
            $this->execute($sql, $params);
            return true;
        } catch (Exception $e) {
            error_log("Delete Error: " . $e->getMessage());
            throw new Exception("Failed to delete record");
        }
    }

    /**
     * Call stored procedure
     */
    public function callProcedure($procedure, $params = []) {
        try {
            $placeholders = array_fill(0, count($params), '?');
            $sql = "CALL " . $procedure . "(" . implode(',', $placeholders) . ")";
            
            $stmt = $this->execute($sql, $params);
            return $stmt->fetchAll();
        } catch (Exception $e) {
            error_log("Procedure Error: " . $e->getMessage());
            throw new Exception("Failed to execute procedure");
        }
    }

    /**
     * Begin transaction
     */
    public function beginTransaction() {
        $this->getConnection()->beginTransaction();
    }

    /**
     * Commit transaction
     */
    public function commit() {
        $this->getConnection()->commit();
    }

    /**
     * Rollback transaction
     */
    public function rollback() {
        $this->getConnection()->rollBack();
    }
}

// Create global database instance
$db = new Database();

?>
