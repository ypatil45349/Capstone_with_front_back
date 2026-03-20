# Simple in-memory storage

chunks_storage = []


def store_chunks(chunks):
    global chunks_storage
    chunks_storage.extend(chunks)

    return {"message": "Chunks stored successfully"}


def get_relevant_chunks(query, k=3):
    global chunks_storage

    scored_chunks = []

    for chunk in chunks_storage:
        # simple keyword matching score
        score = sum(word in chunk.lower() for word in query.lower().split())
        scored_chunks.append((score, chunk))

    # sort by score (highest first)
    scored_chunks.sort(reverse=True, key=lambda x: x[0])

    # return top k chunks
    return [chunk for score, chunk in scored_chunks[:k]]