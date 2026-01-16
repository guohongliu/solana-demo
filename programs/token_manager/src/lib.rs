use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    token::{self, Mint, Token, TokenAccount},
};

declare_id!("4KTizS5xJhQFoXQZvJispLWs6Liv8kGuvwQ81q1UhU26");

#[program]
pub mod token_manager {
    use super::*;

    pub fn mint_token(
        ctx: Context<MintToken>,
        decimals: u8,
        amount: u64,
        name: String,
        symbol: String,
        icon: String,
        home: String,
    ) -> Result<()> {
        // Mint initial supply to the payer's ATA
        // if amount > 0 {
        //     token::mint_to(
        //         CpiContext::new(
        //             ctx.accounts.token_program.to_account_info(),
        //             token::MintTo {
        //                 mint: ctx.accounts.mint.to_account_info(),
        //                 to: ctx.accounts.token_account.to_account_info(),
        //                 authority: ctx.accounts.payer.to_account_info(),
        //             },
        //         ),
        //         amount,
        //     )?;
        // }

        // Register Metadata
        let metadata = &mut ctx.accounts.metadata;
        metadata.owner = ctx.accounts.payer.key();
        metadata.mint = ctx.accounts.mint.key();
        metadata.name = name;
        metadata.symbol = symbol;
        metadata.icon = icon;
        metadata.home = home;

        msg!("Token minted and metadata registered successfully");
        msg!("Name: {}", metadata.name);
        msg!("Symbol: {}", metadata.symbol);

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(decimals: u8)]
pub struct MintToken<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        init,
        payer = payer,
        mint::decimals = decimals,
        mint::authority = payer,
    )]
    pub mint: Account<'info, Mint>,

    #[account(
        init,
        payer = payer,
        space = 1000,
        seeds = [b"token_metadata", mint.key().as_ref()],
        bump
    )]
    pub metadata: Account<'info, TokenMetadata>,

    // #[account(
    //     init_if_needed,
    //     payer = payer,
    //     associated_token::mint = mint,
    //     associated_token::authority = payer,
    // )]
    // pub token_account: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    // pub associated_token_program: Program<'info, AssociatedToken>,
    pub rent: Sysvar<'info, Rent>,
}

#[account]
pub struct TokenMetadata {
    pub owner: Pubkey,
    pub mint: Pubkey,
    pub name: String,
    pub symbol: String,
    pub icon: String,
    pub home: String,
}
