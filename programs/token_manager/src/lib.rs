use anchor_lang::prelude::*;

declare_id!("FafvFXA95mrMDq1RZAvFYJ8anftK9iFbD6Vq1s8evv98");

#[program]
pub mod token_manager {
    use super::*;

    pub fn initialize(_ctx: Context<Initialize>) -> Result<()> {
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
