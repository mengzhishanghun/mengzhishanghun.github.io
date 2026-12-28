---
title: Quiz Trainer
description: Import your own multiple choice and true or false questions, redo your mistakes and take mock exams. AI can format the questions, and no account is needed.
type: page
slug: tool-question-bank
draft: false
sitePublish: true
websiteCoverUrl: /media/covers/tools/question-bank-20261226.webp
lang: en
translationKey: tool-question-bank
sourceHash: 6ea013b7bc28aea638a83cdfb9d628cf101b98719603754d0b64abcc2d09a132
translationStatus: translated
generatedBodyHash: bb475080f9de638ab63a31b826a90b796ad4e0bf3e85b469ec2fb31c76f2e12e
---

## How to use

The trainer supports single choice, multiple choice, and true or false questions.

1. Click "Copy format guide" and send it to an AI together with your material, so it can build the question bank.
2. Paste the reply here, or save it as a JSON file and import that. The page lists any questions with problems. Click "Copy problem list" to have the AI fix them.
3. Choose in-order practice, random practice, mistakes or a mock exam.
4. To move to another device, click "Export everything" and import that file on the new device. You can then carry on where you left off.

## Format guide

Copy the whole block below to an AI, then add your material.

```text
Turn the material I provide into a question bank. Output JSON inside a single code block.

Example:
{
  "name": "Question bank name",
  "questions": [
    {
      "type": "single",
      "question": "A single choice question",
      "options": ["First option", "Second option", "Third option", "Fourth option"],
      "answer": "B",
      "explanation": "Explanation, optional",
      "category": "Category, optional"
    },
    {
      "type": "multiple",
      "question": "A multiple choice question",
      "options": ["First option", "Second option", "Third option", "Fourth option"],
      "answer": ["A", "C"]
    },
    {
      "type": "judge",
      "question": "A true or false statement",
      "answer": true
    }
  ]
}

Rules:
1. type must be single (single choice), multiple (multiple choice) or judge (true or false). Skip other types, such as fill in the blank and short answer.
2. Do not put A, B, C or D in front of the options. Write answers as letters, where A is the first option.
3. For true or false questions, the answer is true or false.
4. Options are shuffled during practice, so do not use option letters in explanations. Quote the option's text when you need to mention it.
5. Follow the material for questions and answers, and do not change its meaning. If the material gives no answer, work it out yourself and start the explanation with "Answered by AI".
6. Skip questions that need a picture, and tell me at the end which ones you skipped.
7. If there are many questions, output them in batches. Each batch must be a complete JSON document with the same name.
```

For batches, import the first one, then click "Update" next to that question bank to add the others one at a time. Under "How to update", choose "Keep old questions, only add and update".

## FAQ

### Do I have to import my questions every time?

No. Your question banks, progress, mistakes and starred questions are saved in this browser, so you can carry on next time.

You will need to import an exported file if you switch to another device or browser, clear your browser data, or use a private window. Safari may delete data for sites you have not opened in a long time, so export everything now and then.

### What is the difference between the two exports?

- Export everything includes questions, practice records, mistakes, starred questions and exam scores. Use it for backups or for moving to another device.
- Export questions only leaves out your personal records, so it suits sharing.

### What is the difference between importing and updating?

Importing always creates a new question bank. If the name is already taken, a number is added to it, and the existing question bank is not affected.

Updating replaces the contents of an existing question bank. Click "Update" next to it and choose the new file, or drop the file on its row. When the question and options are the same, the answer and explanation are updated and the newer practice record is kept. If the wording of the question or its options has changed, it counts as a new question. Old questions that are missing from the new file are removed by default, but you can choose to keep them.

### Can I trust answers prepared by AI?

Not always. The page can only check the format, such as a missing answer or an answer that matches none of the options. It cannot tell whether the answer itself is correct. Check the questions against your material before importing, especially those marked "Answered by AI".

### When does a question leave my mistakes?

Questions you get wrong are added to your mistakes automatically. They are removed after 3 correct answers in a row, and a wrong answer resets the count. You can change the number under "Settings" on the question bank page.

### Is the answer still right after the options are shuffled?

Yes. The correct answer follows the text of the option. If the option at B moves to C, the correct answer becomes C.

Questions whose options or explanation say things like "all of the above" or "choose B" keep their original order, because shuffling would change their meaning. You can turn shuffling off under "Settings" on the question bank page.

### Why are there no fill in the blank or short answer questions?

Answers to those can be worded in many ways, and the page cannot mark them reliably.

### Are images and formulas supported?

Images are not supported yet. Formulas are shown as plain text.
