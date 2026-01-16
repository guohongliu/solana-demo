use anchor_lang::prelude::*;

declare_id!("CUzERERo5V7hj8Wu7BW9oUyYG1hCUUdn7qvrmjeJS148");

#[program]
pub mod memo {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, content: String) -> Result<()> {
        let memo = &mut ctx.accounts.memo;
        let user = &ctx.accounts.user;
        
        memo.owner = user.key();
        memo.content = content;
        memo.bump = ctx.bumps.memo;
        
        msg!("Memo initialized with content: {}", memo.content);
        Ok(())
    }

    pub fn update(ctx: Context<Update>, new_content: String) -> Result<()> {
        let memo = &mut ctx.accounts.memo;
        
        memo.content = new_content;
        
        msg!("Memo updated to: {}", memo.content);
        Ok(())
    }

    pub fn delete(_ctx: Context<Delete>) -> Result<()> {
        msg!("Memo deleted and account closed.");
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(content: String)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + 32 + 4 + content.len() + 1 + 100, // 8 discriminator, 32 owner, 4 string len, content, 1 bump, 100 buffer
        seeds = [b"memo", user.key().as_ref()],
        bump
    )]
    pub memo: Account<'info, MemoState>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(
        mut,
        seeds = [b"memo", owner.key().as_ref()],
        bump = memo.bump,
        has_one = owner, // Security check: ensure the owner matches the signer
    )]
    pub memo: Account<'info, MemoState>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct Delete<'info> {
    #[account(
        mut,
        seeds = [b"memo", owner.key().as_ref()],
        bump = memo.bump,
        has_one = owner,
        close = owner, // Closes the account and sends remaining lamports to owner
    )]
    pub memo: Account<'info, MemoState>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[account]
pub struct MemoState {
    pub owner: Pubkey,
    pub content: String,
    pub bump: u8,
}
