use anchor_lang::prelude::*;
use crate::state::*;

#[derive(Accounts)]
pub struct CheckItem<'info> {
    pub filter: Account<'info, BloomFilter>,
}

pub fn check_item(ctx: Context<CheckItem>, item: String) -> Result<()> {
    let filter = &ctx.accounts.filter;
    let exists = filter.check(&item);
    
    if exists {
        msg!("Item '{}' POSSIBLY exists in the filter.", item);
    } else {
        msg!("Item '{}' DEFINITELY does NOT exist in the filter.", item);
    }
    
    Ok(())
}
