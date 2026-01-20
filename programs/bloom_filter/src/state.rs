

use anchor_lang::prelude::*;

pub const MAX_FILTER_SIZE: usize = 10000;
pub const BLOOM_FILTER_NAME: &str = "bloom_filter";

#[account]
#[derive(InitSpace)]
pub struct BloomFilter {
    #[max_len(32)]
    pub name: String,
    #[max_len(MAX_FILTER_SIZE)]
    pub bit_array: Vec<bool>,
    pub m: u32,
    pub k: u8,
    pub n: u32,
    pub false_positive_rate: f64,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct NewFilter {
    pub name: String,
    pub size: u32,
    pub num_hashes: u8,
}

impl BloomFilter {
    pub fn init(&mut self, new_filter: NewFilter, bump: u8) -> Result<()> {
        self.name = new_filter.name;
        self.m = new_filter.size;
        self.k = new_filter.num_hashes;
        self.n = 0;
        self.false_positive_rate = 0.0;
        self.bit_array = vec![false; new_filter.size as usize];
        self.bump = bump;
        Ok(())
    }

    pub fn add(&mut self, item: &str) -> Result<()> {
        let hashes = self.get_hashes(item);
        for idx in hashes {
            self.bit_array[idx as usize] = true;
        }
        self.n += 1;
        self.update_false_positive_rate();
        Ok(())
    }

    pub fn check(&self, item: &str) -> bool {
        let hashes = self.get_hashes(item);
        for idx in hashes {
            if !self.bit_array[idx as usize] {
                return false;
            }
        }
        true
    }

    fn get_hashes(&self, item: &str) -> Vec<u32> {
        let mut hashes = Vec::with_capacity(self.k as usize);
        let h1 = solana_program::keccak::hash(item.as_bytes()).to_bytes();
        let h2 = solana_program::keccak::hash(&h1).to_bytes();

        let a = u32::from_le_bytes(h1[0..4].try_into().unwrap());
        let b = u32::from_le_bytes(h2[0..4].try_into().unwrap());

        for i in 0..self.k {
            // Double hashing: (a + i * b) % m
            let combined_hash = a.wrapping_add((i as u32).wrapping_mul(b)) % self.m;
            hashes.push(combined_hash);
        }
        hashes
    }

    fn update_false_positive_rate(&mut self) {
        // formula: (1 - e^(-kn/m))^k
        let k = self.k as f64;
        let n = self.n as f64;
        let m = self.m as f64;
        self.false_positive_rate = (1.0 - (-k * n / m).exp()).powf(k);
    }
}

impl NewFilter {
    pub fn validate(&self) -> Result<()> {
        if self.size == 0 || self.num_hashes == 0 {
            return err!(BloomFilterError::InvalidParameters);
        }

        if self.size as usize > MAX_FILTER_SIZE {
            return err!(BloomFilterError::FilterTooLarge);
        }

        Ok(())
    }
}

#[error_code]
pub enum BloomFilterError {
    #[msg("Invalid parameters for Bloom Filter")]
    InvalidParameters,
    #[msg("Filter size exceeds maximum allowed")]
    FilterTooLarge,
}
