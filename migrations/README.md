Create D1 with `npx wrangler d1 create lord-music-db`, place the returned ID in wrangler.toml, then run `npx wrangler d1 migrations apply lord-music-db --remote`.
Registration always creates role=user. Promote a verified first administrator manually through a trusted operator process:
`UPDATE users SET role='admin' WHERE email='YOUR_VERIFIED_EMAIL';`
Never expose DB credentials.
