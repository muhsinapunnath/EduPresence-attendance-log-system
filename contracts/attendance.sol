// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Attendance {
    struct Student {
        string name;
        string rollNo;
        uint enrollmentYear;
        string branch;
        string school;
        bool isRegistered;
    }

    struct AttendanceRecord {
        string faceHash;
        uint timestamp;
    }

    address public teacher;

    bool public isSessionOpen;

    mapping(address => Student) public students;

    mapping(address => mapping(uint => AttendanceRecord)) public attendanceRecords;
   
    event AttendanceMarked(address indexed student, string faceHash, uint date);
    event StudentRegistered(address indexed student, string name, string rollNo);

    constructor() {
        teacher = msg.sender;
        isSessionOpen = false;
    }

    modifier onlyTeacher() {
        require(msg.sender == teacher, "Only teacher can call this");
        _;
    }

    modifier sessionOpen() {
        require(isSessionOpen, "Session is not open");
        _;
    }

    function registerStudent(
        address studentAddress,
        string memory name,
        string memory rollNo,
        uint enrollmentYear,
        string memory branch,
        string memory school
    ) external onlyTeacher {
        require(!students[studentAddress].isRegistered, "Student already registered");

        students[studentAddress] = Student({
            name: name,
            rollNo: rollNo,
            enrollmentYear: enrollmentYear,
            branch: branch,
            school: school,
            isRegistered: true
        });

        emit StudentRegistered(studentAddress, name, rollNo);
    }

    
    function openSession() external onlyTeacher {
        isSessionOpen = true;
    }

   
    function closeSession() external onlyTeacher {
        isSessionOpen = false;
    }

    
    function registerAttendance(address studentAddress, string memory faceHash) 
        external 
        onlyTeacher 
        sessionOpen 
    {
        require(students[studentAddress].isRegistered, "Student not registered");

        uint today = block.timestamp / 1 days; 
        attendanceRecords[studentAddress][today] = AttendanceRecord({
            faceHash: faceHash,
            timestamp: block.timestamp
        });

        emit AttendanceMarked(studentAddress, faceHash, today);
    }

    
    function getStudentDetails(address studentAddress) 
        external 
        view 
        returns (string memory, string memory, uint, string memory, string memory) 
    {
        Student memory student = students[studentAddress];
        require(student.isRegistered, "Student not registered");
        return (student.name, student.rollNo, student.enrollmentYear, student.branch, student.school);
    }

    
    function getAttendance(address studentAddress, uint date) 
        external 
        view 
        returns (string memory faceHash, uint timestamp) 
    {
        AttendanceRecord memory record = attendanceRecords[studentAddress][date];
        require(bytes(record.faceHash).length > 0, "No attendance recorded for this date");
        return (record.faceHash, record.timestamp);
    }
}