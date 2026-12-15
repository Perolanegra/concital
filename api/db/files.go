// Package dbfiles embute os scripts SQL na API (papéis e migrações numeradas).
package dbfiles

import "embed"

//go:embed init/*.sql migrations/*.sql
var FS embed.FS
