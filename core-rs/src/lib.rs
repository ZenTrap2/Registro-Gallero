use serde::Deserialize;
use std::collections::HashMap;
#[cfg(target_arch = "wasm32")]
use wasm_bindgen::prelude::*;
#[cfg(not(target_arch = "wasm32"))]
pub mod storage;

// The UI normalizes search strings with the same Spanish locale as 1.x.
#[derive(Default, Deserialize)]
#[serde(default, rename_all = "camelCase")]
struct Row {
    search: String,
    breed: String,
    status: String,
    farm_id: String,
    purpose: String,
    pl: String,
    birth: String,
    weight_kg: String,
    month: String,
    year: String,
    min_weight: String,
    max_weight: String,
}
fn number(s: &str) -> f64 {
    s.parse().unwrap_or(f64::NAN)
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen)]
pub struct SearchIndex {
    rows: Vec<Row>,
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen)]
impl SearchIndex {
    #[cfg_attr(target_arch = "wasm32", wasm_bindgen(constructor))]
    pub fn new(json: &str) -> Result<SearchIndex, String> {
        Ok(Self {
            rows: serde_json::from_str(json).map_err(|e| e.to_string())?,
        })
    }
    pub fn find(&self, json: &str) -> Result<Vec<u32>, String> {
        let q: Row = serde_json::from_str(json).map_err(|e| e.to_string())?;
        let min = number(&q.min_weight);
        let max = number(&q.max_weight);
        let pl = number(&q.pl);
        let exact = |filter: &str, value: &str| filter.is_empty() || filter == value;
        Ok(self
            .rows
            .iter()
            .enumerate()
            .filter(|(_, r)| {
                exact(&q.breed, &r.breed)
                    && exact(&q.status, &r.status)
                    && exact(&q.purpose, &r.purpose)
                    && exact(&q.year, r.birth.get(..4).unwrap_or(""))
                    && exact(&q.month, r.birth.get(5..7).unwrap_or(""))
                    && (if q.farm_id == "unassigned" {
                        r.farm_id.is_empty()
                    } else {
                        exact(&q.farm_id, &r.farm_id)
                    })
                    && (match q.pl.as_str() {
                        "" => true,
                        "unknown" => r.pl.is_empty(),
                        _ => number(&r.pl) == pl,
                    })
                    && ((q.min_weight.is_empty() && q.max_weight.is_empty())
                        || (!r.weight_kg.is_empty() && {
                            let w = number(&r.weight_kg);
                            !(w < min || w > max)
                        }))
                    && r.search.contains(&q.search)
            })
            .map(|(i, _)| i as u32)
            .collect())
    }
}

// Explicit frames keep long pedigrees off the call stack.
#[cfg_attr(target_arch = "wasm32", wasm_bindgen)]
pub fn ancestry_cycle(json: &str) -> Result<bool, String> {
    let rows: Vec<(String, Vec<String>)> = serde_json::from_str(json).map_err(|e| e.to_string())?;
    let ids: HashMap<_, _> = rows
        .iter()
        .enumerate()
        .map(|(i, (id, _))| (id, i))
        .collect();
    let mut state = vec![0; rows.len()];
    let mut stack = Vec::new();
    for root in 0..rows.len() {
        if state[root] != 0 {
            continue;
        }
        state[root] = 1;
        stack.push((root, 0));
        while let Some((node, next)) = stack.last_mut() {
            if let Some(edge) = rows[*node].1.get(*next) {
                *next += 1;
                if let Some(&i) = ids.get(edge) {
                    match state[i] {
                        1 => return Ok(true),
                        0 => {
                            state[i] = 1;
                            stack.push((i, 0));
                        }
                        _ => {}
                    }
                }
            } else {
                state[*node] = 2;
                stack.pop();
            }
        }
    }
    Ok(false)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn long_chain() {
        let mut rows: Vec<_> = (0..50000)
            .map(|i| (i.to_string(), vec![(i + 1).to_string()]))
            .collect();
        assert!(!ancestry_cycle(&serde_json::to_string(&rows).unwrap()).unwrap());
        rows.last_mut().unwrap().1.push("0".into());
        assert!(ancestry_cycle(&serde_json::to_string(&rows).unwrap()).unwrap());
    }
    #[test]
    fn filters() {
        let index = SearchIndex::new(r#"[{"pl":"0","weightKg":"2.4"},{}]"#).unwrap();
        assert_eq!(index.find(r#"{"pl":"0","minWeight":"2.4"}"#).unwrap(), [0]);
        assert_eq!(index.find(r#"{"pl":"unknown"}"#).unwrap(), [1]);
        assert!(index.find("invalid").is_err());
    }
}
