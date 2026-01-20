use anchor_lang::prelude::*;

pub mod state;
pub mod instructions;

use crate::state::*;
use crate::instructions::*;

declare_id!("CVxSeAa5tRwkCbjr4KDQs5BVxV6CiweJ2a2fQYiZUnHL");

#[program]
pub mod bloom_filter {
    use super::*;

    pub fn initialize(ctx: Context<Init>, new_filter: NewFilter) -> Result<()> {
        instructions::init::init(ctx, new_filter)
    }

    pub fn add(ctx: Context<AddItem>, item: String) -> Result<()> {
        instructions::add::add_item(ctx, item)
    }

    pub fn check(ctx: Context<CheckItem>, item: String) -> Result<()> {
        instructions::check::check_item(ctx, item)
    }
}