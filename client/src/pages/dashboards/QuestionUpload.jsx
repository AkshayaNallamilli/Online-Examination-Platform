import React, { useState, useRef } from "react";
import { api } from "../../api";
import toast from "react-hot-toast";
import { FaUpload, FaFile, FaTimes, FaCheck } from "react-icons/fa";
import "./questionUpload.css";

export default function QuestionUpload({ examId, onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [selectedQuestions, setSelectedQuestions] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    const ext = selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(selectedFile.type) && !["pdf", "docx", "doc"].includes(ext)) {
      toast.error("Only PDF and DOCX files are allowed");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    setFile(selectedFile);
  };

  const handlePreview = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (examId) formData.append("examId", examId);

      const response = await api.post("/teacher/upload-questions/preview", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { preview: questions, totalParsed, validQuestions, validationErrors } = response.data;

      setPreview({
        totalParsed,
        validQuestions,
        validationErrors,
        questions,
      });

      setSelectedQuestions(questions.filter((q) => !q.error));

      if (validationErrors.length > 0) {
        toast.error(`${validationErrors.length} question(s) have errors`);
      } else {
        toast.success(`Successfully parsed ${totalParsed} questions`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to parse file");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuestions = async () => {
    if (!selectedQuestions || selectedQuestions.length === 0) {
      toast.error("No valid questions to save");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/teacher/upload-questions/save", {
        examId,
        questions: selectedQuestions,
      });

      toast.success(`Saved ${response.data.count} questions successfully`);
      setFile(null);
      setPreview(null);
      setSelectedQuestions(null);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (onUploadSuccess) {
        onUploadSuccess(response.data.questions);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save questions");
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (idx) => {
    if (preview.questions[idx].error) return;
    
    const questionId = `temp_${idx}`;
    setSelectedQuestions((prev) => {
      if (prev.find((q) => q._id === questionId)) {
        return prev.filter((q) => q._id !== questionId);
      } else {
        return [...prev, preview.questions[idx]];
      }
    });
  };

  return (
    <div className="uploadContainer">
      <div className="uploadBox">
        <h3 className="uploadTitle">Upload Question Paper</h3>
        <p className="uploadSubtitle">Upload PDF or DOCX file containing questions</p>

        {!preview ? (
          <>
            <div
              className="uploadDrop"
              onClick={() => fileInputRef.current?.click()}
            >
              <FaUpload size={32} className="uploadIcon" />
              <p className="uploadText">Click to upload or drag and drop</p>
              <p className="uploadMeta">PDF or DOCX (Max 10MB)</p>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={handleFileSelect}
                accept=".pdf,.docx,.doc"
              />
            </div>

            {file && (
              <div className="fileSelected">
                <FaFile size={20} className="fileIcon" />
                <div className="fileInfo">
                  <div className="fileName">{file.name}</div>
                  <div className="fileSize">{(file.size / 1024).toFixed(2)} KB</div>
                </div>
                <button
                  className="clearBtn"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  <FaTimes />
                </button>
              </div>
            )}

            <button
              className="previewBtn"
              onClick={handlePreview}
              disabled={!file || loading}
            >
              {loading ? "Parsing..." : "Preview Questions"}
            </button>
          </>
        ) : (
          <>
            <div className="previewStats">
              <div className="statItem">
                <div className="statValue">{preview.totalParsed}</div>
                <div className="statLabel">Total Parsed</div>
              </div>
              <div className="statItem success">
                <div className="statValue">{preview.validQuestions}</div>
                <div className="statLabel">Valid</div>
              </div>
              <div className="statItem error">
                <div className="statValue">{preview.validationErrors.length}</div>
                <div className="statLabel">Errors</div>
              </div>
            </div>

            {preview.validationErrors.length > 0 && (
              <div className="errorBox">
                <div className="errorTitle">Validation Errors</div>
                <ul className="errorList">
                  {preview.validationErrors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="questionsPreview">
              <div className="previewHeader">
                <h4>Questions ({selectedQuestions?.length || 0} selected)</h4>
              </div>
              
              <div className="questionsList">
                {preview.questions.map((question, idx) => (
                  <div
                    key={question._id}
                    className={`questionItem ${question.error ? "error" : ""} ${
                      selectedQuestions?.find((q) => q._id === question._id) ? "selected" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!!question.error}
                      checked={!!selectedQuestions?.find((q) => q._id === question._id)}
                      onChange={() => toggleQuestion(idx)}
                      className="questionCheckbox"
                    />
                    
                    <div className="questionContent">
                      <div className="questionNum">Q{idx + 1}</div>
                      <div className="questionText">{question.questionText}</div>
                      <div className="questionMeta">
                        <span className="metaItem">{question.difficulty}</span>
                        <span className="metaItem">{question.marks} marks</span>
                      </div>
                      {question.error && (
                        <div className="questionError">{question.error}</div>
                      )}
                    </div>

                    {question.error ? (
                      <FaTimes className="statusIcon error" />
                    ) : (
                      <FaCheck className="statusIcon success" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="actionButtons">
              <button
                className="secondaryBtn"
                onClick={() => {
                  setPreview(null);
                  setFile(null);
                  setSelectedQuestions(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              >
                Upload Different File
              </button>
              <button
                className="primaryBtn"
                onClick={handleSaveQuestions}
                disabled={!selectedQuestions || selectedQuestions.length === 0 || loading}
              >
                {loading ? "Saving..." : `Save ${selectedQuestions?.length || 0} Questions`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
