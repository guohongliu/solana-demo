use anchor_lang::prelude::*;

declare_id!("FsbVByrMp28GQqfZpxsgCTsXkQ2zCv3L8vi75sMcj5Rr");

#[program]
pub mod bank {
    use super::*;

    pub fn initialize(_ctx: Context<Initialize>) -> Result<()> {
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
