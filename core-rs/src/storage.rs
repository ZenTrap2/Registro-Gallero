//! Native staging store. Only accepts batches after application validation.
//! Preserves unknown animal fields and attachment references as JSON.
use rusqlite::{params, Connection, Result};
use serde_json::Value;
use std::path::Path;

pub struct Store(Connection);
impl Store {
    pub fn open(path: impl AsRef<Path>) -> Result<Self> {
        let conn = Connection::open(path)?;
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS birds(
            id TEXT PRIMARY KEY NOT NULL CHECK(length(trim(id))>0),
            payload TEXT NOT NULL CHECK(json_valid(payload))
        );
        CREATE INDEX IF NOT EXISTS by_code ON birds(json_extract(payload,'$.code'));
        CREATE INDEX IF NOT EXISTS by_farm ON birds(json_extract(payload,'$.farmId'));",
        )?;
        Ok(Self(conn))
    }
    // IDs are unique, but matching codes and names are allowed after review.
    pub fn insert_batch(&mut self, birds: &[Value]) -> Result<()> {
        let tx = self.0.transaction()?;
        {
            let mut insert = tx.prepare("INSERT INTO birds(id,payload) VALUES (?1,?2)")?;
            for bird in birds {
                insert.execute(params![bird["id"].as_str(), bird.to_string()])?;
            }
        }
        tx.commit()
    }
    pub fn get(&self, id: &str) -> Result<String> {
        self.0
            .query_row("SELECT payload FROM birds WHERE id=?1", [id], |r| r.get(0))
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn rollback_and_reopen() {
        let file = std::env::temp_dir().join(format!(
            "rg-{}-{}.sqlite",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let mut s = Store::open(&file).unwrap();
        let rows:Vec<_>=(0..10000).map(|i|json!({"id":i.to_string(),"code":"A","ancestry":{"m":{"name":"María"}},"photos":["idb-photo:a"]})).collect();
        let start = std::time::Instant::now();
        s.insert_batch(&rows).unwrap();
        println!("10000 inserts {:?}", start.elapsed());
        assert!(s
            .insert_batch(&[json!({"id":"extra"}), json!({"id":"0"})])
            .is_err());
        drop(s);
        let reopened = Store::open(&file).unwrap();
        assert!(matches!(
            reopened.get("extra"),
            Err(rusqlite::Error::QueryReturnedNoRows)
        ));
        for i in [0, 9999] {
            assert_eq!(
                serde_json::from_str::<Value>(&reopened.get(&i.to_string()).unwrap()).unwrap(),
                rows[i]
            );
        }
        drop(reopened);
        std::fs::remove_file(file).unwrap();
    }
}
