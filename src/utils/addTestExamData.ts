import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase-config';

/**
 * Script để thêm dữ liệu test vào Firestore
 * Chạy script này một lần để tạo dữ liệu mẫu
 */

export const addTestExamData = async () => {
    try {
        console.log('🔧 Adding test exam data to Firestore...');

        // Tạo course document
        const courseRef = doc(db, 'courses', 'course1');
        await setDoc(courseRef, {
            name: 'Khóa học React',
            description: 'Học React từ cơ bản đến nâng cao',
            createdAt: serverTimestamp()
        });
        console.log('✅ Course created');

        // Thêm exam 1
        const exam1Ref = doc(db, 'courses', 'course1', 'exams', 'exam1');
        await setDoc(exam1Ref, {
            name: 'Đề kiểm tra React cơ bản',
            durationMinutes: 45,
            createdAt: serverTimestamp(),
            questions: [
                {
                    id: 'q1',
                    content: 'React là gì?',
                    options: [
                        'Một thư viện JavaScript',
                        'Một ngôn ngữ lập trình',
                        'Một framework PHP',
                        'Một database'
                    ],
                    correctOption: 'Một thư viện JavaScript'
                },
                {
                    id: 'q2',
                    content: 'Hook nào dùng để quản lý state?',
                    options: ['useState', 'useEffect', 'useContext', 'useRef'],
                    correctOption: 'useState'
                },
                {
                    id: 'q3',
                    content: 'JSX là gì?',
                    options: [
                        'JavaScript XML',
                        'Java Syntax Extension',
                        'JSON XML',
                        'JavaScript Extension'
                    ],
                    correctOption: 'JavaScript XML'
                },
                {
                    id: 'q4',
                    content: 'Component nào là functional component?',
                    options: [
                        'const App = () => {}',
                        'class App extends React.Component',
                        'function App() extends Component',
                        'App = new Component()'
                    ],
                    correctOption: 'const App = () => {}'
                },
                {
                    id: 'q5',
                    content: 'Props trong React dùng để làm gì?',
                    options: [
                        'Truyền dữ liệu giữa các components',
                        'Lưu trữ state',
                        'Gọi API',
                        'Render HTML'
                    ],
                    correctOption: 'Truyền dữ liệu giữa các components'
                }
            ]
        });
        console.log('✅ Exam 1 created');

        // Thêm exam 2
        const exam2Ref = doc(db, 'courses', 'course1', 'exams', 'exam2');
        await setDoc(exam2Ref, {
            name: 'Đề kiểm tra React Hooks',
            durationMinutes: 30,
            createdAt: serverTimestamp(),
            questions: [
                {
                    id: 'q1',
                    content: 'useEffect chạy khi nào?',
                    options: [
                        'Sau khi component render',
                        'Trước khi component render',
                        'Khi component unmount',
                        'Không bao giờ'
                    ],
                    correctOption: 'Sau khi component render'
                },
                {
                    id: 'q2',
                    content: 'Dependency array rỗng [] trong useEffect có nghĩa gì?',
                    options: [
                        'Chỉ chạy một lần khi mount',
                        'Chạy mỗi lần render',
                        'Không bao giờ chạy',
                        'Chạy khi unmount'
                    ],
                    correctOption: 'Chỉ chạy một lần khi mount'
                },
                {
                    id: 'q3',
                    content: 'useContext dùng để làm gì?',
                    options: [
                        'Truy cập Context API',
                        'Quản lý state',
                        'Gọi API',
                        'Tạo ref'
                    ],
                    correctOption: 'Truy cập Context API'
                }
            ]
        });
        console.log('✅ Exam 2 created');

        // Thêm exam 3
        const exam3Ref = doc(db, 'courses', 'course1', 'exams', 'exam3');
        await setDoc(exam3Ref, {
            name: 'Đề kiểm tra React Advanced',
            durationMinutes: 60,
            createdAt: serverTimestamp(),
            questions: [
                {
                    id: 'q1',
                    content: 'useMemo dùng để làm gì?',
                    options: [
                        'Memoize giá trị tính toán',
                        'Memoize function',
                        'Tạo state',
                        'Gọi API'
                    ],
                    correctOption: 'Memoize giá trị tính toán'
                },
                {
                    id: 'q2',
                    content: 'useCallback dùng để làm gì?',
                    options: [
                        'Memoize function',
                        'Memoize giá trị',
                        'Tạo state',
                        'Gọi API'
                    ],
                    correctOption: 'Memoize function'
                },
                {
                    id: 'q3',
                    content: 'React.memo dùng để làm gì?',
                    options: [
                        'Tối ưu re-render component',
                        'Tạo state',
                        'Gọi API',
                        'Tạo context'
                    ],
                    correctOption: 'Tối ưu re-render component'
                },
                {
                    id: 'q4',
                    content: 'useReducer thường dùng khi nào?',
                    options: [
                        'State phức tạp với nhiều sub-values',
                        'State đơn giản',
                        'Không bao giờ',
                        'Chỉ trong class component'
                    ],
                    correctOption: 'State phức tạp với nhiều sub-values'
                }
            ]
        });
        console.log('✅ Exam 3 created');

        console.log('🎉 All test data added successfully!');
        console.log('📍 Path: courses/course1/exams/');

        return true;
    } catch (error) {
        console.error('❌ Error adding test data:', error);
        throw error;
    }
};

// Uncomment để chạy ngay khi import
// addTestExamData();
