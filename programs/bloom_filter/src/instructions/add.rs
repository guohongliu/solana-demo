use anchor_lang::prelude::*;
use crate::state::*;

#[derive(Accounts)]
pub struct AddItem<'info> {
    pub user: Signer<'info>,
    #[account(
        mut,
        seeds = [
            BLOOM_FILTER_NAME.as_bytes(),
            user.key().as_ref(),
            filter.name.as_bytes()
        ],
        bump = filter.bump
    )]
    pub filter: Account<'info, BloomFilter>,
}

pub fn add_item(ctx: Context<AddItem>, item: String) -> Result<()> {
    let filter = &mut ctx.accounts.filter;
    filter.add(&item)?;
    msg!("Added item: {}", item);
    msg!("Current n: {}, False Positive Rate: {}", filter.n, filter.false_positive_rate);
    Ok(())
}
