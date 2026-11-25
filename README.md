# Importação na Prática

Ferramenta da Comercial Pant LTDA para extrair da apostila em PDF uma versão em Markdown editável para revisão do conteúdo.

## Instalação

Use Python 3.12. Crie e ative um ambiente virtual.

```bash
python -m venv .venv
```

No Windows PowerShell, execute `.\.venv\Scripts\Activate.ps1`. No Linux ou macOS, execute `source .venv/bin/activate`.

```bash
python -m pip install -r requirements.txt
```

No Linux com CPU, se você usa uv, pode instalar as dependências com `uv pip install --torch-backend cpu -r requirements.txt` no lugar do comando pip.

## Converter a apostila

```bash
python converter.py "Importacao_na_Pratica_Curso.pdf"
```

O resultado fica em `resultado/Importacao_na_Pratica_Curso.md`. Use `--saida` para escolher outro destino. Para PDFs com texto selecionável, acrescente `--sem-ocr` para converter sem reconhecimento de texto em imagens.

Na primeira conversão, tenha conexão para baixar os modelos. Revise a ordem dos blocos, os textos, as tabelas e as referências a imagens antes de reaproveitar o Markdown. A conversão extrai conteúdo para edição. A diagramação comercial e o leitor interativo são etapas próprias.
