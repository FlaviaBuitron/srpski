"""Lee de stdin una lista de {voice, text, path} y crea cada MP3 con edge-tts."""
import asyncio
import json
import os
import sys

import edge_tts


async def synthesize(job, limit):
    partial = job["path"] + ".part"
    async with limit:
        for attempt in range(5):
            try:
                await edge_tts.Communicate(job["text"], job["voice"]).save(partial)
                if os.path.getsize(partial) == 0:
                    raise RuntimeError("audio vacío")
                os.replace(partial, job["path"])
                return True
            except Exception as error:  # red inestable o límite del servicio
                last = error
                await asyncio.sleep(2**attempt)
        if os.path.exists(partial):
            os.remove(partial)
        print(f"Error en «{job['text']}»: {last}", file=sys.stderr)
        return False


async def main():
    jobs = json.load(sys.stdin)
    limit = asyncio.Semaphore(6)
    done = failed = 0
    for task in asyncio.as_completed([synthesize(j, limit) for j in jobs]):
        ok = await task
        done += 1
        failed += not ok
        if done % 100 == 0 or done == len(jobs):
            print(f"  {done}/{len(jobs)}", flush=True)
    return 1 if failed else 0


sys.exit(asyncio.run(main()))
