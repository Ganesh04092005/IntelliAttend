# Contributing to IntelliAttend

## Branch Strategy

```
main          ← stable, production-ready code only
└── develop   ← integration branch for completed features
    ├── feature/<name>    ← new features
    ├── fix/<name>        ← bug fixes
    ├── chore/<name>      ← dependency updates, config, tooling
    └── docs/<name>       ← documentation changes
```

**Never commit directly to `main`.**  
Always open a Pull Request from `develop` → `main` when releasing.

---

## Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>
```

### Types

| Type       | When to use                                      |
|------------|--------------------------------------------------|
| `feat`     | A new feature                                    |
| `fix`      | A bug fix                                        |
| `docs`     | Documentation only changes                       |
| `style`    | Formatting, whitespace — no logic changes        |
| `refactor` | Code restructuring — no feature or bug change    |
| `test`     | Adding or updating tests                         |
| `chore`    | Build process, dependency updates, config        |

### Scopes (optional)

`auth`, `attendance`, `student`, `teacher`, `ai`, `penalty`, `frontend`, `backend`

### Examples

```bash
feat(attendance): add QR code expiry validation
fix(auth): handle expired JWT token on refresh
chore(deps): upgrade mongoose to v9.7
docs: update API endpoint table in README
refactor(student): extract risk calculation to service layer
```

---

## Pull Request Checklist

- [ ] Branch name follows the convention above
- [ ] Commits follow Conventional Commits format
- [ ] No `.env` or secrets committed
- [ ] `node_modules/` is not included
- [ ] Code runs locally without errors
- [ ] PR description explains what changed and why
