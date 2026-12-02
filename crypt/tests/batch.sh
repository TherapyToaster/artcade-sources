#!/bin/bash
# usage: tests/batch.sh god|nogod "heroes" "seeds"
for h in $2; do for s in $3; do echo -n "$h $s: "; python3 /workspace/crypt/tests/run_bot.py $1 $h $s 2>&1 | grep -E "LAST|ERRS" | tr '\n' ' ' | cut -c1-230; echo; done; done
