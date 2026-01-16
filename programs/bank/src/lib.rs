use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("3Sm4LchExVWyWXSqW66Ncbryq5qDKgrgPvqxhhsiajNQ");

#[program]
pub mod bank {
    use super::*;

    // 初始化用户的银行账户
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let bank_account = &mut ctx.accounts.bank_account;
        bank_account.owner = ctx.accounts.user.key();
        bank_account.balance = 0;
        
        msg!("Bank account created for user: {}", bank_account.owner);
        Ok(())
    }

    // 存款: 用户 -> 银行 PDA
    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        // 1. 转账 SOL (User -> Bank PDA)
        let cpi_context = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: ctx.accounts.owner.to_account_info(),
                to: ctx.accounts.bank_account.to_account_info(),
            },
        );
        system_program::transfer(cpi_context, amount)?;

        // 2. 更新状态
        let bank_account = &mut ctx.accounts.bank_account;
        bank_account.balance += amount;

        msg!("Deposited {} lamports. New balance: {}", amount, bank_account.balance);
        Ok(())
    }

    // 提款: 银行 PDA -> 用户
    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        let bank_account = &mut ctx.accounts.bank_account;
        let owner = &mut ctx.accounts.owner;

        // 1. 检查余额
        require!(bank_account.balance >= amount, BankError::InsufficientFunds);

        // 2. 转账 SOL (Bank PDA -> User)
        // 注意：PDA 转账需要签名
        let seeds = &[
            b"bank_account",
            owner.key.as_ref(),
            &[ctx.bumps.bank_account],
        ];
        let signer = &[&seeds[..]];

        let cpi_context = CpiContext::new_with_signer(
            ctx.accounts.system_program.to_account_info(),
            system_program::Transfer {
                from: bank_account.to_account_info(),
                to: owner.to_account_info(),
            },
            signer,
        );
        system_program::transfer(cpi_context, amount)?;

        // 3. 更新状态
        bank_account.balance -= amount;

        msg!("Withdrew {} lamports. New balance: {}", amount, bank_account.balance);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 8, // discriminator + owner + balance
        seeds = [b"bank_account", user.key().as_ref()],
        bump
    )]
    pub bank_account: Account<'info, BankAccount>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(
        mut,
        seeds = [b"bank_account", owner.key().as_ref()],
        bump,
        has_one = owner,
    )]
    pub bank_account: Account<'info, BankAccount>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(
        mut,
        seeds = [b"bank_account", owner.key().as_ref()],
        bump,
        has_one = owner,
    )]
    pub bank_account: Account<'info, BankAccount>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[account]
pub struct BankAccount {
    pub owner: Pubkey,
    pub balance: u64,
}

#[error_code]
pub enum BankError {
    #[msg("Insufficient funds in bank account.")]
    InsufficientFunds,
}
