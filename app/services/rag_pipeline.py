import os

llm = None


def get_llm():
    global llm

    if llm is None:
        from langchain_groq import ChatGroq

        llm = ChatGroq(
            api_key=os.getenv("GROQ_API_KEY"),
            model="llama-3.1-8b-instant"
        )

    return llm


def ask_question(question):
    from app.services.vector_store import get_relevant_chunks

    # Get relevant chunks
    chunks = get_relevant_chunks(question)

    # Create context
    context = "\n".join(chunks)

    prompt = f"""Answer using this context.

Context:
{context}

Question:
{question}
"""

    llm = get_llm()
    response = llm.invoke(prompt)

    return response.content