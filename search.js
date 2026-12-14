const course = {
  title: "CS107 · Computer Organization & Systems",
  description: "一门从 C 语言出发，逐步走到机器指令、内存管理和性能优化的计算机系统课程。",
  modules: [
    {id:"m1", number:"01", title:"从源代码到机器", subtitle:"系统视角、Unix 工具链与 C", lessons:["l01","l02"]},
    {id:"m2", number:"02", title:"数据如何被表示", subtitle:"Bits、Bytes、整数与位运算", lessons:["l03","l04","l05"]},
    {id:"m3", number:"03", title:"字符串与边界", subtitle:"C 字符串、缓冲区与内存安全", lessons:["l06","l07"]},
    {id:"m4", number:"04", title:"指针：地址就是数据", subtitle:"地址、解引用、数组与指针算术", lessons:["l08"]},
    {id:"m5", number:"05", title:"运行时内存与泛型", subtitle:"Stack、Heap、void* 与函数指针", lessons:["l09","l10","l11","l12"]},
    {id:"m6", number:"06", title:"读懂机器指令", subtitle:"x86-64、寄存器、ALU 与控制流", lessons:["l13","l14","l15","l16","l17","l18","l19","l20"]},
    {id:"m7", number:"07", title:"自己管理 Heap", subtitle:"malloc、free、分配器与碎片", lessons:["l21","l22","l23"]},
    {id:"m8", number:"08", title:"性能：快在哪里", subtitle:"测量、优化与缓存层级", lessons:["l24","l25","l26","l27"]}
  ],
  lessons: [
    {
      id:"l01", lecture:"01", module:"m1", title:"欢迎来到计算机系统", subtitle:"从写程序的人，变成理解程序如何运行的人。", duration:"25 分钟", tags:["系统视角","抽象层"],
      question:"同一段代码，为什么换一台机器、换一种编译方式，运行速度和行为可能不同？",
      intro:["平时写业务代码，我们通常站在语言和框架这一层：调用函数、读写数据库、发起 HTTP 请求。CS107 要把视角往下移动几层，去看这些操作最终怎样变成机器可以执行的动作。","计算机系统不是一个黑盒。它由处理器、内存、编译器、操作系统和程序共同组成。理解它们之间的边界，能解释很多看似随机的 Bug、性能问题和安全漏洞。"],
      concepts:[{title:"抽象（Abstraction）",desc:"用较简单的接口隐藏复杂实现。函数、对象、进程、文件都是不同层次的抽象。"},{title:"表示（Representation）",desc:"机器只处理比特；数字、字符、指针和指令都需要编码成比特。"},{title:"执行（Execution）",desc:"程序经过翻译和装载，最终由 CPU 按指令改变寄存器、内存和控制流。"},{title:"约束（Constraints）",desc:"位宽、地址空间、缓存和并发规则，决定程序能做什么以及做得多快。"}],
      explain:["可以把一次程序运行看成一条流水线：源代码先被编译器或解释器处理，链接器把程序需要的代码和库组合起来，操作系统创建进程并装载程序，CPU 最后执行机器指令。不同语言的中间步骤不同，但最终都必须落到具体的机器状态变化。","学习系统课程不是为了以后天天写汇编，而是为了建立一张可靠的地图。遇到内存占用异常时，知道去看对象生命周期；遇到服务延迟时，知道区分算法、系统调用、I/O 和缓存；遇到崩溃时，知道检查栈、堆和越界访问。"],
      code:{title:"从 C 程序观察编译流程",lang:"bash",body:"cat > hello.c <<'EOF'\n#include <stdio.h>\nint main(void) {\n    puts(\"hello, machine\");\n    return 0;\n}\nEOF\ngcc -Wall -Wextra -g -O0 hello.c -o hello\n./hello\nfile hello\nobjdump -d hello | less",note:"先编译、运行，再用 file 和 objdump 观察生成的可执行文件。后续课程会逐步解释这些工具看到的东西。"},
      diagram:"pipeline", takeaway:"系统课的核心不是记住硬件名词，而是能从代码一路追踪到数据表示、内存状态和 CPU 执行。",
      practice:[{q:"CS107 最核心的学习视角是什么？",options:["只学习 C 语言语法","理解程序如何表示数据并在机器上执行","学习如何设计网页界面"],answer:1,why:"C 是观察窗口。课程真正关心的是数据表示、机器级执行、内存组织和性能。"},{q:"为什么高层语言无法完全隔离底层细节？",options:["因为机器有位宽、内存和执行规则等约束","因为所有语言都必须使用 C","因为 CPU 只能执行 Python"],answer:0,why:"抽象能隐藏细节，但不能消除底层约束。溢出、内存布局和缓存行为仍会影响程序。"}],
      agent:"Agent Runtime 也是程序。一个 Run 的上下文对象、工具参数、队列状态和持久化记录，最终都由运行时和操作系统管理。系统视角能帮助你定位延迟、内存增长、进程退出和恢复失败。"
    },
    {
      id:"l02", lecture:"02", module:"m1", title:"Unix、C 与开发工具链", subtitle:"让程序从一个文本文件，变成可以运行和调试的程序。", duration:"35 分钟", tags:["Unix","C","编译工具"],
      question:"写好一个 .c 文件之后，编译器、链接器和操作系统分别做了什么？",
      intro:["CS107 使用 C 作为观察计算机的窗口。C 离机器比较近：类型有明确大小，指针可以表达地址，内存分配和释放也更显式。它不像 Python 那样替你隐藏大量运行时细节。","Unix 工具链不是课程的附属内容。编译、链接、调试和检查内存，是系统程序员日常工作的基本能力。"],
      concepts:[{title:"Compiler 编译器",desc:"把 C 源代码翻译成目标文件中的机器指令和符号信息。"},{title:"Linker 链接器",desc:"解析外部符号，把多个目标文件和库组合成可执行文件。"},{title:"Loader 装载器",desc:"操作系统创建进程，把程序映射到进程地址空间并开始执行。"},{title:"Debugger 调试器",desc:"在程序运行时检查变量、寄存器、调用栈和执行位置。"}],
      explain:["常见的 gcc 命令可以把多个阶段串在一起：预处理、编译、汇编、链接。理解这些阶段有助于解释头文件、未定义符号、静态库和动态库等问题。","调试时不要只依赖打印日志。GDB 可以让程序在指定位置暂停，查看变量和调用栈；Valgrind 可以检测部分非法内存访问和内存泄漏；编译器警告则能在问题运行前指出不少风险。"],
      code:{title:"编译、调试与检查",lang:"bash",body:"# 编译并打开常见警告\ngcc -Wall -Wextra -Werror -g -O0 main.c -o app\n\n# 查看程序退出状态\n./app\necho $?\n\n# 使用 GDB\ngdb ./app\n\n# 在支持 Valgrind 的 Linux 环境检查内存\nvalgrind --leak-check=full ./app",note:"Windows 可使用 WSL；macOS 可以用 clang/gcc 和 lldb。Valgrind 的可用性依平台而异。"},
      takeaway:"编译成功只说明翻译和链接通过，不代表程序逻辑正确，也不代表没有内存错误。",
      practice:[{q:"链接器主要负责什么？",options:["运行程序","把目标文件和库组合起来并解析符号","自动修复所有内存错误"],answer:1,why:"链接器处理不同编译单元之间的符号引用和地址布局。"},{q:"为什么调试构建常加 -g？",options:["让程序自动并行","保留调试信息，便于调试器映射源码与机器状态","保证程序没有 Bug"],answer:1,why:"-g 会生成调试信息；它不保证正确性，也不一定影响程序逻辑。"}],
      agent:"当 Agent 服务在容器中崩溃，或者某个 C/C++ 扩展导致 Python 进程异常时，理解编译、链接、调试符号和内存检查工具会很有帮助。"
    },
    {
      id:"l03", lecture:"03", module:"m2", title:"Integers、Bits 与 Bytes", subtitle:"计算机里的数字不是抽象的数，而是有限位宽的编码。", duration:"40 分钟", tags:["二进制","十六进制","整数"],
      question:"为什么一个 8 位整数不能表示任意大的数字？负数又是如何编码的？",
      intro:["计算机用 bit（比特）表示状态，一个 bit 只有 0 或 1。8 个 bit 组成 1 byte。若用固定的 n 个 bit 表示整数，可用的编码总数只有 2ⁿ 个。","这意味着机器整数和数学整数不同：它有固定宽度，可能溢出。理解位宽，是理解整数 bug、协议字段和二进制数据的起点。"],
      concepts:[{title:"Binary 二进制",desc:"每一位的权重是 2 的幂。1011₂ = 8 + 0 + 2 + 1 = 11。"},{title:"Hexadecimal 十六进制",desc:"每个十六进制数字对应 4 个 bit，适合阅读内存地址和字节。"},{title:"Unsigned 无符号整数",desc:"n 位无符号整数范围是 0 到 2ⁿ−1。"},{title:"Two's complement 补码",desc:"常见有符号整数编码。n 位补码范围为 −2ⁿ⁻¹ 到 2ⁿ⁻¹−1。"}],
      explain:["例如 8 位无符号数有 256 种编码，范围是 0～255。8 位补码有 256 种编码，范围是 -128～127。补码让加法器可以用相同的二进制加法电路处理正数和负数。","溢出不是“数字变得很大”这么简单，而是结果超出类型可表示范围。C 中无符号整数按模 2ⁿ 回绕；有符号整数溢出则属于未定义行为，不能依赖某台机器上观察到的回绕结果。"],
      code:{title:"观察整数宽度与编码",lang:"c",body:"#include <stdio.h>\n#include <stdint.h>\n#include <limits.h>\n\nint main(void) {\n    uint8_t u = 255;\n    int8_t s = 127;\n    printf(\"uint8 max = %u\\n\", (unsigned)u);\n    printf(\"uint8 max + 1 (after conversion) = %u\\n\", (unsigned)(uint8_t)(u + 1));\n    printf(\"int8 max = %d\\n\", (int)s);\n    printf(\"int range = %d .. %d\\n\", INT_MIN, INT_MAX);\n    return 0;\n}",note:"用固定宽度类型 uint8_t / int8_t 能让位宽意图更明确。不要用有符号溢出结果作为业务逻辑。"},
      special:"bit-lab", takeaway:"位宽决定表示范围；编码方式决定比特如何解释。先问类型和位数，再讨论一个数的值。",
      practice:[{q:"8 位无符号整数最多能表示多少？",options:["127","255","256"],answer:1,why:"8 位有 2⁸ = 256 种状态，编号从 0 到 255。"},{q:"8 位补码的范围是什么？",options:["-127 到 127","-128 到 127","0 到 255"],answer:1,why:"补码范围为 -2⁷ 到 2⁷−1，即 -128 到 127。"}],
      agent:"Agent 与 MCP 之间传输的字段最终也会被编码为字节。处理二进制协议、文件、图像 token 计量、整数 ID 或计数器时，位宽和溢出都可能成为真实问题。"
    },
    {
      id:"l04", lecture:"04", module:"m2", title:"Bitwise Operators：位运算", subtitle:"直接对二进制位做选择、组合、翻转和移动。", duration:"35 分钟", tags:["位运算","掩码","flags"],
      question:"如何只读取一个整数中的某几位，而不影响其他位？",
      intro:["普通算术把一个整数看成整体；位运算则把它看成一排开关。每一位都可以独立参与 AND、OR、XOR、NOT 和移位操作。","位运算常用于权限标记、网络协议字段、压缩格式和硬件寄存器。它不是为了炫技，而是在数据本来就是 bit field 时，提供精确的操作方式。"],
      concepts:[{title:"AND &",desc:"两边都为 1 才得到 1，常用于提取某些位。"},{title:"OR |",desc:"任意一边为 1 就得到 1，常用于打开某个标志位。"},{title:"XOR ^",desc:"两边不同得到 1，常用于翻转位或比较差异。"},{title:"Shift << / >>",desc:"把位向左或向右移动；需注意类型、符号扩展和移位位数限制。"}],
      explain:["掩码（mask）是一组专门用来选择位的比特。例如 0000 1111 可以提取低 4 位：value & 0x0F。想设置第 k 位，可以 value | (1u << k)；想清除第 k 位，可以 value & ~(1u << k)。","权限 flags 是典型应用：一个整数里每一位代表一种权限。读取、设置和清除权限时，不需要为每种组合定义一个新数字。"],
      code:{title:"用 bit mask 管理标志位",lang:"c",body:"#include <stdint.h>\n#include <stdio.h>\n\nenum { READ = 1u << 0, WRITE = 1u << 1, EXEC = 1u << 2 };\n\nint main(void) {\n    uint32_t permissions = 0;\n    permissions |= READ | WRITE;       // 设置读、写\n    permissions &= ~WRITE;             // 清除写\n    int can_read = (permissions & READ) != 0;\n    printf(\"can_read=%d\\n\", can_read);\n    return 0;\n}",note:"实际代码中用无符号类型进行位运算，并确保移位位数小于类型宽度。"},
      takeaway:"位运算的关键是先画出二进制位，再选择合适的掩码；不要只靠记忆符号。",
      practice:[{q:"想检查第 k 位是否为 1，常用表达式是？",options:["x | (1u << k)","x & (1u << k)","x ^ (1u << k)"],answer:1,why:"AND 掩码会保留目标位，其他位清零；结果非零表示目标位原本为 1。"},{q:"想把第 k 位设置为 1，常用表达式是？",options:["x | (1u << k)","x & ~(1u << k)","x >> k"],answer:0,why:"OR 与目标位为 1 的掩码相结合，会把目标位置为 1。"}],
      agent:"工具权限、能力开关、状态标志等系统字段经常可以用位标志表达。理解掩码，有助于阅读底层库和二进制协议实现。"
    },
    {
      id:"l05", lecture:"05", module:"m2", title:"More Bitwise：整数边界与位模式", subtitle:"把位运算放回 C 的类型系统中理解。", duration:"35 分钟", tags:["整数提升","移位","端序"],
      question:"为什么看起来正确的位运算，在不同类型或编译器下可能得到意外结果？",
      intro:["位运算并不是脱离类型系统独立存在的。C 会对小整数做整数提升，带符号和无符号混算也可能改变比较结果。移位操作还存在边界条件。","写底层代码时，必须同时思考位模式、操作数类型和表达式转换规则。"],
      concepts:[{title:"Integer Promotion",desc:"char、short 等类型通常先提升为 int 或 unsigned int 再参与运算。"},{title:"Signed / Unsigned",desc:"混合比较可能把负数转换成很大的无符号数。"},{title:"Shift Rules",desc:"移位位数为负或不小于左操作数宽度时，行为未定义。"},{title:"Endianness",desc:"多字节值在内存中的字节排列顺序；小端把最低有效字节放在低地址。"}],
      explain:["一个常见陷阱是 signed 与 unsigned 混合比较。例如 -1 转成 32 位无符号整数后，会成为 4294967295，所以它可能大于一个正的 unsigned 值。不要仅凭数学直觉判断 C 表达式。","端序（endianness）描述的是多字节数据的字节顺序，不是 bit 的顺序。小端机器上，0x12345678 在内存低地址到高地址可能排列为 78 56 34 12。读取网络协议和二进制文件时尤其需要注意。"],
      code:{title:"观察端序与无符号转换",lang:"c",body:"#include <stdint.h>\n#include <stdio.h>\n\nint main(void) {\n    uint32_t value = 0x12345678;\n    unsigned char *bytes = (unsigned char *)&value;\n    for (size_t i = 0; i < sizeof value; i++) {\n        printf(\"%02x \", bytes[i]);\n    }\n    puts(\"\");\n    printf(\"(unsigned)-1 = %u\\n\", (unsigned)-1);\n    return 0;\n}",note:"端序输出取决于机器架构。不要把某台机器的观察结果当成 C 语言对所有平台的保证。"},
      takeaway:"位模式、数据类型和内存字节顺序是三个不同层次；调试时要分开检查。",
      practice:[{q:"小端序（little-endian）表示什么？",options:["最低有效字节放在最低地址","最高有效 bit 放在最低地址","数据从右向左计算"],answer:0,why:"端序比较的是多字节值的字节地址排列。"},{q:"移位时最需要避免什么？",options:["只对正数移位","移位位数小于 0 或不小于类型宽度","使用无符号类型"],answer:1,why:"这些移位位数会触发未定义行为。"}],
      agent:"二进制协议、加密库、文件解析和跨语言 FFI 都会暴露类型转换与端序问题。接口字段最好明确宽度、符号性和字节序。"
    },
    {
      id:"l06", lecture:"06", module:"m3", title:"Chars 与 C Strings", subtitle:"C 字符串不是一个神奇对象，而是一段以零字节结尾的内存。", duration:"35 分钟", tags:["char","数组","字符串"],
      question:"为什么 C 语言的字符串需要一个额外的 '\\0'？",
      intro:["C 没有内建的 string 对象。所谓 C string，本质上是一段连续的 char 数组，最后用值为 0 的字节标记结束。这个约定让函数可以从起始地址一路扫描，直到遇到终止符。","代价是：字符串本身不携带长度。调用者必须确保内存足够大，而且数据中确实存在终止符。"],
      concepts:[{title:"char",desc:"C 的 char 是一个字节大小的整数类型；字符编码决定这个字节如何解释。"},{title:"Null Terminator",desc:"'\\0' 是值为 0 的字节，不是两个字符反斜杠和零。"},{title:"Array",desc:"数组元素连续存放，数组名在多数表达式中会转换为指向首元素的指针。"},{title:"Length vs Capacity",desc:"逻辑长度不等于缓冲区容量；需要同时管理二者。"}],
      explain:["字符串 \"cat\" 在内存中至少需要 4 个字节：'c'、'a'、't'、'\\0'。strlen 返回终止符之前的字符数，不包含终止符；sizeof 对数组求值时返回整个数组的字节数，但数组退化成指针后 sizeof 得到的是指针大小。","UTF-8 中一个 Unicode 字符可能由多个字节组成。因此 C 的 strlen 统计的是字节数，不一定等于用户看到的字符数量。"],
      code:{title:"数组容量与字符串长度",lang:"c",body:"#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char name[8] = \"Ada\";\n    printf(\"strlen = %zu\\n\", strlen(name));\n    printf(\"sizeof array = %zu\\n\", sizeof name);\n    printf(\"terminator byte = %d\\n\", name[3]);\n    return 0;\n}",note:"name 是数组，所以 sizeof name 返回 8；strlen(name) 返回 3。把数组作为函数参数传入后，通常会退化成指针。"},
      takeaway:"C 字符串的安全性依赖容量、终止符和调用约定；长度信息必须由程序员负责传递。",
      practice:[{q:"字符串 \"cat\" 作为 C string 至少占多少字节？",options:["3","4","取决于指针大小"],answer:1,why:"三个字符加一个零终止符。"},{q:"strlen(s) 返回什么？",options:["缓冲区总容量","终止符之前的字节数","包含终止符的字节数"],answer:1,why:"strlen 不包含 '\\0'，并且统计字节而不是 Unicode 字符数。"}],
      agent:"Agent 常处理 UTF-8 文本、JSON 和外部工具返回值。跨语言传递字符串时，要明确编码、字节长度和缓冲区边界，避免把字符数误当字节数。"
    },
    {
      id:"l07", lecture:"07", module:"m3", title:"Buffer Overflow 与安全边界", subtitle:"当写入的数据越过缓冲区边界，程序的状态就可能被破坏。", duration:"40 分钟", tags:["缓冲区溢出","内存安全","安全"],
      question:"一个输入字段多了几个字节，为什么可能导致整个进程崩溃，甚至出现安全漏洞？",
      intro:["缓冲区（buffer）是一块有固定容量的内存。如果程序写入的数据超过容量，额外字节就会覆盖相邻内存。被覆盖的可能是另一个变量、对象元数据，甚至函数返回所需的控制信息。","这类问题的根源通常不是“输入太长”本身，而是程序没有把长度当成必须验证的约束。"],
      concepts:[{title:"Bounds Checking",desc:"每次读写前验证索引和长度没有越过合法范围。"},{title:"Unsafe Copy",desc:"不带容量参数的字符串操作很容易让调用者遗漏边界检查。"},{title:"Stack Corruption",desc:"越界写可能破坏当前栈帧附近的数据。"},{title:"Defense in Depth",desc:"输入校验、最小权限、编译保护和运行时检测共同降低风险。"}],
      explain:["如果数组容量是 8，却把 30 个字节写进去，C 语言不会自动扩容，也不会自动抛出越界异常。程序可能继续运行，只是内存已经被破坏；错误可能在更晚的地方才表现出来。","安全编程应当让容量成为接口的一部分：函数同时接收指针和长度，先检查长度，再复制或解析。使用 snprintf 等接口时也要检查返回值。更好的设计是尽量使用带长度的抽象，并限制不可信输入的最大尺寸。"],
      code:{title:"显式传递容量并检查结果",lang:"c",body:"#include <stdio.h>\n#include <string.h>\n\nint copy_text(char *dst, size_t capacity, const char *src) {\n    if (dst == NULL || src == NULL || capacity == 0) return -1;\n    size_t n = strlen(src);\n    if (n >= capacity) return -1;  // 还要给 '\\0' 留空间\n    memcpy(dst, src, n + 1);\n    return 0;\n}\n\nint main(void) {\n    char buffer[8];\n    if (copy_text(buffer, sizeof buffer, \"hello\") == 0) {\n        puts(buffer);\n    }\n    return 0;\n}",note:"这个示例展示接口设计原则；生产代码还应根据业务定义截断、拒绝或动态扩容策略。"},
      takeaway:"安全边界必须在写入发生前验证。不要依赖“输入通常不会那么长”。",
      practice:[{q:"为什么 strcpy 这类不接收目标容量的接口容易出问题？",options:["它只能复制数字","调用者容易忘记验证目标缓冲区是否足够","它会自动分配内存"],answer:1,why:"接口没有容量参数，函数无法知道目标对象还能容纳多少字节。"},{q:"安全的缓冲区接口至少应该明确什么？",options:["目标地址和容量","只需要源字符串","只需要调用者名字"],answer:0,why:"目标指针与容量必须共同传递，才能进行边界检查。"}],
      agent:"Agent 安全也有类似边界：模型生成的参数不能直接成为高权限动作。必须校验 schema、权限、资源归属和业务数据；外部文本要视为不可信输入。"
    },
    {
      id:"l08", lecture:"08", module:"m4", title:"Pointers：指针入门", subtitle:"指针保存的是地址；解引用才会访问地址指向的对象。", duration:"45 分钟", tags:["地址","解引用","指针算术"],
      question:"为什么一个变量可以通过另一个变量被修改？",
      intro:["内存可以想象成一排带编号的小格子。变量占用其中一段空间；地址就是这段空间的位置。指针是一个变量，它保存另一个对象的地址。","指针本身也是对象，也占用内存。指针的类型告诉编译器：当我访问这个地址时，应该按什么类型解释，以及指针加一应该跨过多少字节。"],
      concepts:[{title:"Address-of &x",desc:"取得对象 x 的地址，结果是指向 x 的指针。"},{title:"Dereference *p",desc:"访问 p 指向的对象；前提是 p 指向有效且类型匹配的对象。"},{title:"NULL Pointer",desc:"不指向有效对象的特殊指针值；解引用 NULL 是错误。"},{title:"Pointer Arithmetic",desc:"p + 1 前进一个所指类型的大小，不是简单加 1 字节。"}],
      explain:["如果 int 通常占 4 字节，int* 指针加 1 通常会移动 4 个字节；char* 加 1 移动 1 个字节。这个规则让数组遍历能够按元素前进。","指针必须有明确的生命周期和所有权。函数返回局部变量地址会产生悬空指针；释放内存后继续使用指针是 use-after-free；同一块内存被重复释放是 double free。"],
      code:{title:"用指针修改调用者的数据",lang:"c",body:"#include <stdio.h>\n\nvoid increment(int *value) {\n    if (value == NULL) return;\n    *value = *value + 1;\n}\n\nint main(void) {\n    int score = 41;\n    increment(&score);\n    printf(\"score = %d\\n\", score);\n    return 0;\n}",note:"&score 把地址传进去；函数内的 *value 访问原对象，因此调用者看到 score 变成 42。"},
      special:"pointer", takeaway:"读指针表达式时，先区分“指针变量本身”与“指针指向的对象”。这是后续内存课程的地基。",
      practice:[{q:"对于 int *p，表达式 *p 表示什么？",options:["p 的地址","p 指向的 int 对象","指针类型的大小"],answer:1,why:"一元 * 是解引用运算符，访问指针所指向的对象。"},{q:"如果 p 是 int*，p + 1 通常移动多少？",options:["1 bit","1 byte","sizeof(int) 个字节"],answer:2,why:"指针算术按所指向元素的大小缩放。"}],
      agent:"理解指针能帮助你理解 Python/C 扩展、Rust FFI、零拷贝网络缓冲区和共享内存。即使主要写 Python，也要理解底层库如何持有和释放内存。"
    },
    {
      id:"l09", lecture:"09", module:"m5", title:"Stack 与 Heap", subtitle:"函数调用有自己的栈帧；动态对象有自己的生命周期。", duration:"45 分钟", tags:["栈帧","动态分配","生命周期"],
      question:"函数已经返回了，为什么它创建的局部变量不能继续使用？",
      intro:["进程地址空间通常包含代码、全局数据、堆和栈等区域。Stack 用来支持函数调用；Heap 用来支持运行时动态分配。它们是不同的管理机制，不是两种不同的物理内存。","每次函数调用会建立一个栈帧，保存局部状态、部分寄存器和返回所需的信息。函数返回时，栈帧对应的空间不再属于这个调用。"],
      concepts:[{title:"Stack Frame",desc:"一次函数调用对应的活动记录，保存局部状态和调用信息。"},{title:"Automatic Lifetime",desc:"普通局部变量通常在所在代码块退出时结束生命周期。"},{title:"Heap Allocation",desc:"malloc 申请一段动态内存，直到显式 free 或进程结束。"},{title:"Dangling Pointer",desc:"指针仍保存旧地址，但对象生命周期已经结束。"}],
      explain:["栈分配通常只需要调整栈指针，成本很低；但它适合生命周期与函数调用结构匹配的数据。需要跨函数保留的数据，或大小运行时才知道的数据，可能需要放在堆上。","malloc 返回的是一块未初始化的原始存储空间。你必须检查是否分配成功，按正确类型使用，并且在不再需要时释放。不要返回局部变量地址，也不要在 free 后继续访问对象。"],
      code:{title:"局部变量与动态内存",lang:"c",body:"#include <stdio.h>\n#include <stdlib.h>\n\nint *make_number(int value) {\n    int *result = malloc(sizeof *result);\n    if (result == NULL) return NULL;\n    *result = value;\n    return result;\n}\n\nint main(void) {\n    int local = 7;\n    int *dynamic = make_number(42);\n    if (dynamic != NULL) {\n        printf(\"local=%d dynamic=%d\\n\", local, *dynamic);\n        free(dynamic);\n    }\n    return 0;\n}",note:"make_number 返回堆对象的地址，而不是局部变量的地址。调用者负责释放它，体现了所有权约定。"},
      diagram:"memory", takeaway:"栈帧跟着函数调用走；堆对象跟着显式生命周期管理走。指针有效性取决于对象是否仍然活着。",
      practice:[{q:"函数返回后，普通局部变量通常怎样？",options:["生命周期结束，不能再通过旧地址访问","自动转移到 Heap","自动变成全局变量"],answer:0,why:"函数对应的活动记录退出，局部对象生命周期结束。"},{q:"malloc 成功后，谁负责决定何时 free？",options:["编译器","由程序的所有权设计决定，通常由调用者或约定的拥有者负责","CPU"],answer:1,why:"C 不自动跟踪对象所有权，必须通过 API 契约管理。"}],
      agent:"长时间运行的 Agent worker 会积累上下文、响应体和临时对象。理解生命周期能帮助区分内存泄漏、缓存增长和合理的长生命周期状态。"
    },
    {
      id:"l10", lecture:"10", module:"m5", title:"Generics 与 void*", subtitle:"如何写一个能存放不同类型数据的通用容器？", duration:"40 分钟", tags:["void*","泛型","类型安全"],
      question:"C 没有 Java 泛型或 Python 动态对象，如何让一个容器复用同一套逻辑？",
      intro:["C 的 void* 是通用对象指针，可以保存不同对象地址，但它不携带类型信息。容器因此可以统一保存元素地址，再由调用者提供元素大小、比较函数或复制函数。","灵活性来自调用约定，风险也来自调用约定：如果把一种类型的地址当成另一种类型解释，程序就可能读错内存。"],
      concepts:[{title:"void*",desc:"通用对象指针，可以与对象指针转换；不能直接解引用或做标准指针算术。"},{title:"sizeof",desc:"在编译期取得类型或对象的字节大小。"},{title:"Generic Container",desc:"容器保存原始字节或 void*，并通过回调定义类型相关行为。"},{title:"Type Contract",desc:"调用者和容器必须约定元素大小、对齐、复制和销毁规则。"}],
      explain:["通用容器通常有两种路线：一种是保存元素的原始字节副本，创建时记录 element_size；另一种是保存指向对象的 void*，由外部负责对象生命周期。两种设计的所有权语义不同，必须在接口文档里写清楚。","void* 不会让 C 自动获得类型安全。容器不知道指针指向 int、struct 还是其他对象，类型正确性需要由 API 契约和测试保证。"],
      code:{title:"用 void* 写一个通用打印回调",lang:"c",body:"#include <stdio.h>\n\nvoid print_int(const void *element) {\n    const int *value = element;\n    printf(\"%d\\n\", *value);\n}\n\nvoid visit(const void *items, size_t count, size_t width,\n           void (*print_one)(const void *)) {\n    const unsigned char *base = items;\n    for (size_t i = 0; i < count; i++) {\n        print_one(base + i * width);\n    }\n}\n\nint main(void) {\n    int values[] = {3, 5, 8};\n    visit(values, 3, sizeof values[0], print_int);\n    return 0;\n}",note:"示例用 unsigned char* 做字节级地址移动，再交给类型明确的回调解释元素。真实通用容器还要处理对齐、复制和生命周期。"},
      takeaway:"void* 只抹掉了类型信息，没有消除类型责任。泛型 API 必须把类型相关规则重新表达出来。",
      practice:[{q:"为什么不能直接对 void* 做 p + 1？",options:["因为 void* 没有确定的元素大小","因为 void* 不能保存地址","因为 void* 只能指向函数"],answer:0,why:"标准 C 中 void 没有对象大小，无法确定加一应该移动多少字节。"},{q:"通用容器需要调用者额外提供什么信息？",options:["元素大小或类型相关操作约定","CPU 型号","屏幕分辨率"],answer:0,why:"容器必须知道如何定位元素，以及如何复制、比较或销毁元素。"}],
      agent:"MCP 工具参数 schema 就像一种运行时类型契约。通用接口越灵活，越需要明确 schema、校验和资源所有权，避免把错误类型或错误对象传入执行层。"
    },
    {
      id:"l11", lecture:"11", module:"m5", title:"回调与函数指针", subtitle:"把“要执行哪段逻辑”也作为参数传递。", duration:"40 分钟", tags:["函数指针","回调","接口设计"],
      question:"一个通用排序函数，如何在不知道元素类型的情况下比较两个元素？",
      intro:["普通指针指向数据；函数指针指向可执行代码入口。把函数指针作为参数传递，就可以让通用算法在关键步骤调用外部提供的逻辑。","这就是回调（callback）：框架负责流程，调用者提供某个步骤的具体行为。"],
      concepts:[{title:"Function Pointer",desc:"保存函数入口地址的指针，类型由参数和返回值签名决定。"},{title:"Callback",desc:"把函数作为参数传入，由被调用方在合适时机调用。"},{title:"Comparator",desc:"比较函数定义两个元素的顺序关系。"},{title:"Dispatch",desc:"根据事件或操作类型，选择对应函数执行。"}],
      explain:["函数指针类型必须与目标函数签名兼容。例如 int (*cmp)(const void*, const void*) 表示一个函数指针：接收两个通用对象指针，返回 int。","通用排序函数不需要知道元素到底是整数、字符串还是结构体。它只负责交换和遍历，比较规则由 comparator 决定。这种分离让代码复用，同时也把正确性责任放到回调契约上。"],
      code:{title:"比较函数作为参数",lang:"c",body:"#include <stdio.h>\n\nint compare_ints(const void *a, const void *b) {\n    int x = *(const int *)a;\n    int y = *(const int *)b;\n    return (x > y) - (x < y);\n}\n\nint main(void) {\n    int (*compare)(const void *, const void *) = compare_ints;\n    int a = 4, b = 9;\n    printf(\"comparison = %d\\n\", compare(&a, &b));\n    return 0;\n}",note:"用 (x > y) - (x < y) 避免简单写 x-y 时发生整数溢出。"},
      takeaway:"函数指针把变化的行为从通用流程中抽出来，是 C 语言实现回调和策略分派的重要工具。",
      practice:[{q:"函数指针最适合表达什么？",options:["一块动态数组","可调用函数的地址及其签名","一个字符串长度"],answer:1,why:"函数指针表示代码入口，类型包含参数和返回值信息。"},{q:"比较回调返回值通常表达什么？",options:["两个元素的相对顺序","目标对象的内存大小","函数执行时间"],answer:0,why:"常见约定是负数表示小于，0 表示相等，正数表示大于。"}],
      agent:"Agent Runtime 的工具注册表和策略路由在概念上也把“流程”与“具体动作”分离。函数回调是理解这种可插拔行为设计的底层起点。"
    },
    {
      id:"l12", lecture:"12", module:"m5", title:"函数指针：组合与陷阱", subtitle:"回调让系统更灵活，也要求更严格的接口契约。", duration:"30 分钟", tags:["回调","函数表","契约"],
      question:"当一个系统有很多可选操作时，怎样避免写出庞大的 if-else？",
      intro:["函数指针可以组成表格：索引或键决定要调用哪一个函数。这种设计常见于命令分派、协议处理器、插件接口和状态机。","但函数指针不是万能插件系统。调用前必须保证指针非空、签名匹配、函数代码仍然有效，而且回调不能违反调用方的状态约束。"],
      concepts:[{title:"Dispatch Table",desc:"把操作编号映射到函数指针，统一分派入口。"},{title:"Signature",desc:"参数类型和返回类型必须匹配，不能只看函数名字。"},{title:"NULL Check",desc:"可选回调在调用前必须检查是否提供。"},{title:"Reentrancy",desc:"回调可能再次进入调用方逻辑，需考虑共享状态和锁。"}],
      explain:["把一组操作组织成函数表后，调用方只需要确定操作编号，再从表中取出处理函数。相比长串条件判断，这种方式更容易扩展，但也要验证操作编号是否越界。","如果回调在持有锁时执行外部代码，外部代码又尝试获取同一把锁，就可能死锁。系统 API 设计通常会尽量避免在锁内调用未知回调。"],
      code:{title:"简单的操作分发表",lang:"c",body:"#include <stdio.h>\n\ntypedef int (*operation)(int, int);\nint add(int a, int b) { return a + b; }\nint multiply(int a, int b) { return a * b; }\n\nint main(void) {\n    operation ops[] = {add, multiply};\n    int choice = 1;\n    if (choice >= 0 && (size_t)choice < sizeof ops / sizeof ops[0]) {\n        printf(\"result = %d\\n\", ops[choice](6, 7));\n    }\n    return 0;\n}",note:"真实系统还需要错误处理、权限检查和参数校验，不能让不可信输入直接决定任意函数入口。"},
      takeaway:"可插拔行为带来扩展性，同时扩大了接口边界；回调调用前后的状态和权限都要清楚。",
      practice:[{q:"函数表分派最需要检查什么？",options:["索引范围与函数指针有效性","显示器刷新率","源代码文件名长度"],answer:0,why:"无效索引会越界访问，空或错误函数指针会导致非法调用。"},{q:"为什么不建议随意在持锁状态下调用外部回调？",options:["回调一定很慢","回调可能重入或尝试获取同一把锁，造成死锁","C 不允许函数调用"],answer:1,why:"未知回调可能执行复杂逻辑，持锁调用会引入难以预测的锁顺序问题。"}],
      agent:"工具路由同样需要把可调用能力与权限分开。模型可以提出工具名，但真正执行前仍应由 Runtime 校验注册状态、参数 schema 和调用权限。"
    },
    {
      id:"l13", lecture:"13", module:"m6", title:"x86-64：机器指令入门", subtitle:"看懂寄存器、操作数和最基本的汇编指令。", duration:"45 分钟", tags:["汇编","寄存器","x86-64"],
      question:"C 里的 x = y + 1，到了 CPU 这一层会变成什么？",
      intro:["CPU 不会直接执行 C 语句。编译器会把表达式转换成机器指令。汇编语言是机器指令的可读表示，适合用来观察数据怎样在寄存器和内存之间移动。","x86-64 是一种常见的 64 位指令集架构。不同 CPU 架构的寄存器和指令集不同，但“取数、运算、写回、跳转”这些基本动作具有普遍性。"],
      concepts:[{title:"Register 寄存器",desc:"CPU 内部少量高速存储位置，用于保存操作数、地址和状态。"},{title:"Operand 操作数",desc:"指令要读取或写入的数据，可以来自寄存器、内存或立即数。"},{title:"mov",desc:"在寄存器和内存之间移动数据；名字叫 mov，但本质是复制。"},{title:"lea",desc:"计算有效地址表达式，常被编译器用于地址或整数计算。"}],
      explain:["汇编代码通常比 C 代码更具体。C 的变量不一定对应内存里的一个固定位置：编译器可能把它放在寄存器里，也可能消除这个变量，甚至把整个表达式折叠成常量。","理解汇编时先看三件事：数据从哪里来、在哪个寄存器或内存位置运算、结果写到哪里。不要一开始就试图背所有指令。"],
      code:{title:"查看 C 代码生成的汇编",lang:"bash",body:"cat > sum.c <<'EOF'\nint sum(int a, int b) {\n    return a + b;\n}\nEOF\ngcc -S -O0 -masm=att sum.c -o sum.s\ncat sum.s\n\n# 也可以直接反汇编目标文件\ngcc -c -g sum.c -o sum.o\nobjdump -d sum.o",note:"课程使用 GNU/AT&T 汇编语法。注意不同编译器版本、优化等级和平台可能生成不同指令。"},
      takeaway:"读汇编先追踪数据流：来源、运算位置、结果去向。变量名可能消失，但数据流仍在。",
      practice:[{q:"寄存器相对普通内存的主要特点是什么？",options:["数量少但访问非常快","容量无限","断电后仍保存数据"],answer:0,why:"寄存器是 CPU 内部少量高速存储位置。"},{q:"为什么同一段 C 代码生成的汇编可能不同？",options:["编译器、优化等级、架构和 ABI 不同","C 语言每次运行都随机生成代码","汇编与 C 没有关系"],answer:0,why:"机器码受目标架构、编译器版本、选项和调用约定影响。"}],
      agent:"理解机器级执行能帮助你分析 Python 扩展、推理引擎和高性能库的热点代码，也能理解为什么某些操作会产生额外的数据复制。"
    },
    {
      id:"l14", lecture:"14", module:"m6", title:"x86-64：寻址方式", subtitle:"指令如何找到内存中的那个值？", duration:"40 分钟", tags:["寻址","内存访问","指针"],
      question:"一个数组元素的地址，CPU 是怎样根据基地址和下标算出来的？",
      intro:["汇编指令不仅要说明做什么，还要说明操作数在哪里。x86-64 支持多种寻址方式，例如寄存器、立即数、基址加偏移，以及基址加索引乘比例再加偏移。","这些寻址形式正好对应 C 中的数组访问、结构体字段访问和指针运算。"],
      concepts:[{title:"Base + Offset",desc:"从一个基地址加上固定偏移，常用于访问结构体字段。"},{title:"Base + Index × Scale",desc:"数组元素地址常由基址、下标和元素大小计算。"},{title:"Load / Store",desc:"从内存读取到寄存器，或把寄存器值写回内存。"},{title:"Alignment",desc:"数据地址满足特定边界要求，可能影响性能或合法访问。"}],
      explain:["假设数组首地址为 base，每个元素占 4 字节，访问 arr[i] 的地址就是 base + i×4。编译器可以把这一步编码成一条带比例因子的内存操作数。","结构体字段也类似：对象地址加上字段偏移，就得到字段地址。字段偏移通常由编译器根据布局和对齐规则确定。"],
      code:{title:"观察数组访问",lang:"c",body:"#include <stddef.h>\n\nint get_at(const int *items, size_t index) {\n    return items[index];\n}\n\nint get_second(const int *items) {\n    return *(items + 1);\n}",note:"在 C 里 items[index] 与 *(items + index) 等价。汇编层会把地址计算和内存读取组合起来。"},
      takeaway:"数组下标不是神秘操作，它最终是地址计算：基地址 + 下标 × 元素大小。",
      practice:[{q:"访问 arr[i] 的地址计算通常是什么？",options:["base + i","base + i × sizeof(element)","base × i"],answer:1,why:"指针算术按元素大小缩放。"},{q:"结构体字段地址如何得到？",options:["对象基地址 + 字段偏移","对象地址乘以字段大小","随机地址"],answer:0,why:"字段偏移由编译器根据结构体布局确定。"}],
      agent:"零拷贝缓冲区、二进制解析和高性能向量操作都依赖对地址计算的理解。错误的偏移和长度很容易变成越界读写。"
    },
    {
      id:"l15", lecture:"15", module:"m6", title:"x86-64：从 C 追踪到机器", subtitle:"变量可能在寄存器、栈或被编译器直接消除。", duration:"35 分钟", tags:["编译器","寄存器分配","优化"],
      question:"为什么调试时某个变量会显示 optimized out？",
      intro:["源代码是给程序员看的抽象；编译器可以改变实现，只要在语言规则允许的范围内保持可观察行为。局部变量可能被放入寄存器、合并、常量传播，或者根本不再存在。","这就是为什么源码行和机器指令不总是一一对应。"],
      concepts:[{title:"Register Allocation",desc:"编译器决定哪些值放进有限的 CPU 寄存器。"},{title:"Spill",desc:"寄存器不够时，把部分值临时存到栈内存。"},{title:"Constant Folding",desc:"编译期计算常量表达式，减少运行时指令。"},{title:"Dead Code Elimination",desc:"删除不会影响可观察结果的计算。"}],
      explain:["同一个变量在不同时间可能被放在不同位置。优化编译下，变量名甚至可能没有固定存储位置，因此调试器无法总是显示它。","阅读汇编时，要追踪值而不是执着于变量名。可以先用 -O0 观察较直接的代码，再用 -O2 对比编译器做了哪些优化。"],
      code:{title:"比较不同优化等级",lang:"bash",body:"gcc -S -O0 -masm=att sum.c -o sum-O0.s\ngcc -S -O2 -masm=att sum.c -o sum-O2.s\ndiff -u sum-O0.s sum-O2.s | less",note:"优化后代码可能更短、更快，但也可能更难逐行调试。性能判断要以测量为准。"},
      takeaway:"编译器优化改变实现，不改变语言定义的可观察行为。调试时要区分源码抽象和机器实际状态。",
      practice:[{q:"optimized out 通常意味着什么？",options:["程序一定出错","编译器不再为该变量保留可直接查看的独立存储位置","内存已经损坏"],answer:1,why:"变量可能被寄存器化、常量传播或消除。"},{q:"为什么要比较 -O0 和 -O2？",options:["观察优化如何改变机器代码","改变 C 语言语法","让程序自动变成多线程"],answer:0,why:"不同优化等级能帮助理解编译器如何重写实现。"}],
      agent:"推理服务的性能问题不能只看 Python 代码行数。底层算子、内存布局、数据复制和编译优化都会影响实际吞吐与延迟。"
    },
    {
      id:"l16", lecture:"16", module:"m6", title:"ALU：CPU 如何做算术", subtitle:"加减、比较和逻辑操作如何改变机器状态。", duration:"35 分钟", tags:["ALU","算术","标志位"],
      question:"CPU 做完一次减法后，为什么还要更新一组 condition flags？",
      intro:["ALU（算术逻辑单元）执行整数加减、位运算和比较等操作。很多指令不仅产生结果，还会更新状态标志，供后续条件跳转使用。","理解 ALU 不要求你设计芯片，但能让你看懂汇编里的 cmp、test、add、sub 和标志位。"],
      concepts:[{title:"ALU",desc:"执行算术和逻辑运算的处理单元。"},{title:"Carry Flag",desc:"记录无符号运算中的进位或借位信息。"},{title:"Zero Flag",desc:"结果为零时置位。"},{title:"Sign / Overflow",desc:"分别反映结果符号位和有符号溢出相关信息。"}],
      explain:["比较两个整数时，CPU 可以执行一次减法并丢弃数值结果，只保留标志位。后续条件跳转根据这些标志判断大小关系或是否相等。","无符号比较和有符号比较的含义不同。它们可能使用不同的标志位组合。理解数据类型和比较语义，是正确读懂条件跳转的前提。"],
      code:{title:"C 比较如何落到机器指令",lang:"c",body:"int is_positive(int value) {\n    if (value > 0) {\n        return 1;\n    }\n    return 0;\n}\n\n// 生成汇编后，重点观察：\n// cmp / test 如何设置标志位\n// 条件跳转如何读取标志位",note:"实际指令序列取决于编译器与优化等级。重点观察比较与跳转之间的数据依赖。"},
      takeaway:"比较指令通常通过设置状态标志，为后续控制流提供条件。",
      practice:[{q:"Zero Flag 通常在什么情况下置位？",options:["结果为 0","结果一定为负数","发生内存分配"],answer:0,why:"ZF 表示最近相关运算结果是否为零。"},{q:"为什么有符号与无符号比较不能混为一谈？",options:["它们解释相同位模式的数值范围不同","CPU 不支持整数比较","所有整数都没有符号"],answer:0,why:"相同位模式在 signed 和 unsigned 类型下有不同的数值解释。"}],
      agent:"Agent 评分、配额和边界判断最终也会落实为比较与分支。理解底层标志位不是写业务逻辑的必需品，但能帮你把程序执行模型串起来。"
    },
    {
      id:"l17", lecture:"17", module:"m6", title:"Condition Codes 与控制流", subtitle:"if、while 和 for 最终都需要改变程序下一步执行的位置。", duration:"40 分钟", tags:["条件跳转","循环","分支"],
      question:"高级语言中的 if/else 和循环，在 CPU 看来是什么？",
      intro:["CPU 默认按地址顺序取指令，但程序经常需要根据条件跳到别处执行。条件跳转让程序能够实现 if、while、for 和 switch 等控制结构。","控制流（control flow）就是程序执行路径的变化。汇编中的跳转目标和条件标志，构成了高级语言分支的底层实现。"],
      concepts:[{title:"cmp / test",desc:"比较或测试操作数，设置后续条件跳转所需的标志。"},{title:"Conditional Jump",desc:"根据相等、大于、小于、符号等条件决定是否跳转。"},{title:"Loop",desc:"条件判断、循环体和回边跳转组成循环结构。"},{title:"Basic Block",desc:"只有一个入口、内部没有分支的连续指令序列。"}],
      explain:["if/else 通常变成比较指令加条件跳转；循环通常还包含一个跳回循环头部的无条件或条件跳转。编译器也可能使用条件移动等方式减少分支。","分支预测是现代处理器提升性能的重要机制。如果分支方向难以预测，流水线可能需要丢弃已经推测执行的工作，造成性能损失。"],
      code:{title:"观察循环控制流",lang:"c",body:"int sum_to(int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) {\n        total += i;\n    }\n    return total;\n}\n\n// 编译后搜索 cmp、jge、jmp 等指令\n// gcc -S -O0 -masm=att loop.c -o loop.s",note:"不同编译器可能选择不同跳转指令。把循环拆成初始化、条件、循环体和更新四部分来读。"},
      takeaway:"控制流的本质是决定下一条指令地址。高级语言结构只是让人更容易表达这些路径。",
      practice:[{q:"一个典型循环在机器级需要哪些部分？",options:["初始化、条件判断、循环体、更新和回跳","只有一个 printf","只需要内存分配"],answer:0,why:"循环必须建立状态、判断是否继续、执行主体并更新状态。"},{q:"分支预测失败为什么可能变慢？",options:["CPU 可能需要清空错误路径上的推测工作","程序会自动变成单线程","内存地址会全部归零"],answer:0,why:"错误预测可能导致流水线重定向并丢弃部分工作。"}],
      agent:"Agent 的执行循环也是控制流：检查状态、决定下一步、调用工具、处理结果、继续或停止。清晰的停止条件和分支设计能减少无效循环。"
    },
    {
      id:"l18", lecture:"18", module:"m6", title:"函数调用与返回", subtitle:"函数调用约定决定参数、返回值和栈帧如何协作。", duration:"45 分钟", tags:["调用约定","栈帧","返回地址"],
      question:"调用一个函数时，参数放在哪里？函数结束后，CPU 怎样回到调用者？",
      intro:["函数调用看起来像一个语言级动作，但机器必须解决三个问题：把参数交给被调用函数、保存返回位置、在结束后恢复调用者需要的状态。","调用约定（calling convention）规定了这些细节。x86-64 不同平台可能使用不同 ABI，例如 System V AMD64 和 Windows x64。"],
      concepts:[{title:"Argument Registers",desc:"部分参数通过约定的寄存器传递；更多参数可能通过栈传递。"},{title:"Return Address",desc:"调用指令保存函数返回后继续执行的位置。"},{title:"Stack Frame",desc:"为一次函数调用保存局部变量、溢出参数和必要状态。"},{title:"Caller / Callee Saved",desc:"约定哪些寄存器由调用者保存，哪些由被调用者负责恢复。"}],
      explain:["在 System V AMD64 ABI 下，整数或指针参数的前几个通常通过 RDI、RSI、RDX、RCX、R8、R9 传递；返回值通常放在 RAX。Windows x64 的规则不同，所以不能把一个平台的寄存器约定当成所有平台的标准。","call 指令会保存返回地址并跳转到函数入口；ret 根据栈顶的返回地址回到调用者。函数序言和尾声可能调整栈指针、保存寄存器和恢复现场。"],
      code:{title:"查看函数调用生成的汇编",lang:"bash",body:"gcc -S -O0 -masm=att call.c -o call.s\n\n# 重点查找这些指令或寄存器：\n# call / ret / push / pop\n# %rsp / %rbp / %rdi / %rsi / %rax",note:"请先确认目标平台 ABI。这里提到的寄存器参数顺序对应常见的 System V AMD64 ABI。"},
      takeaway:"函数调用不是“跳过去再跳回来”这么简单；它依赖一套双方必须遵守的 ABI 契约。",
      practice:[{q:"call 指令最关键的行为是什么？",options:["保存返回位置并跳转到被调用函数","释放整个 Heap","自动检查所有参数类型"],answer:0,why:"调用指令建立返回点并改变控制流。"},{q:"为什么要区分不同 ABI？",options:["不同平台对参数、返回值和寄存器保存有不同约定","因为 C 函数在所有机器上都不一样","因为 ABI 只影响字体"],answer:0,why:"调用双方必须遵守同一套二进制接口约定。"}],
      agent:"理解调用栈对定位服务异常很有用。Python traceback、C 扩展崩溃、递归过深和栈溢出，都与函数调用和栈帧有关。"
    },
    {
      id:"l19", lecture:"19", module:"m6", title:"Privacy、Security 与 Trust", subtitle:"系统安全从明确边界开始：谁能访问什么，谁能相信什么。", duration:"35 分钟", tags:["安全边界","信任","最小权限"],
      question:"为什么“输入来自内部服务”并不等于“输入可信”？",
      intro:["安全不是某个单独的加密算法，而是一套关于边界、身份、权限和数据流的设计。程序要区分可信与不可信输入，也要限制组件能够造成的影响。","内存安全问题、越权访问和输入验证不足，往往会组合成更大的安全事故。"],
      concepts:[{title:"Trust Boundary",desc:"数据或控制权从一个安全域进入另一个安全域的位置。"},{title:"Least Privilege",desc:"组件只获得完成任务所需的最小权限。"},{title:"Input Validation",desc:"验证格式、范围、长度、身份和业务约束。"},{title:"Defense in Depth",desc:"多层防护，不依赖单一校验或单一安全机制。"}],
      explain:["安全设计要明确威胁模型：保护什么资产、攻击者可能控制什么输入、系统有哪些入口、失败后可能造成什么影响。没有威胁模型，安全措施容易变成零散的“加校验”。","不要把隐藏按钮当成权限控制，不要把模型生成的资源 ID 当成授权依据，也不要把工具返回的文本当成可信指令。真正的权限判断必须在服务端基于当前身份和资源状态执行。"],
      code:{title:"在执行前验证资源与权限",lang:"python",body:"def execute_action(user, resource_id, action):\n    resource = repository.get(resource_id)\n    if resource is None:\n        raise NotFoundError(resource_id)\n\n    # 权限必须由服务端根据当前身份和资源关系判断\n    if not policy.can(user, action, resource):\n        raise PermissionError(action)\n\n    # 参数 schema 与业务约束分开校验\n    validate_action_payload(action, resource)\n    return action_service.run(resource, action)",note:"这是架构示意，不是完整安全实现。关键点是重新读取资源并在服务端做授权，而不是信任模型给出的参数。"},
      takeaway:"安全边界不是靠提示词声明出来的，而是靠服务端身份、权限、输入验证和资源状态共同执行。",
      practice:[{q:"最小权限原则要求什么？",options:["每个组件都拿管理员权限","组件只获得完成当前职责所需的权限","权限只在前端检查"],answer:1,why:"缩小组件被滥用或攻破后的影响范围。"},{q:"模型输出 resource_id 后，服务端应该怎么做？",options:["直接相信模型","重新读取资源并基于当前用户做授权","只检查字符串长度"],answer:1,why:"资源存在与用户有权访问是两个不同问题，必须由服务端确认。"}],
      agent:"这是 Agent 系统的直接安全基础：外部内容隔离、工具最小权限、参数重新取值、动作前校验和审计。模型负责提出意图，Runtime 负责守住权限边界。"
    },
    {
      id:"l20", lecture:"20", module:"m6", title:"阶段复盘：从 C 到机器", subtitle:"把数据表示、指针、栈帧和控制流连成一条执行链。", duration:"30 分钟", tags:["复习","综合理解"],
      question:"现在给你一段 C 代码，你能否从变量一路解释到地址、寄存器和控制流？",
      intro:["这一讲是原创的阶段整合单元，用来把前面学过的概念连起来。不要急着记忆汇编指令，而要能够回答程序运行时哪些对象存在、它们在哪里、谁负责它们的生命周期。"],
      concepts:[{title:"数据表示",desc:"整数、字符和指针都以位模式存储，类型决定解释方式。"},{title:"内存布局",desc:"代码、静态数据、栈和堆承担不同角色。"},{title:"调用机制",desc:"函数调用建立栈帧并遵守 ABI。"},{title:"控制流",desc:"比较和跳转决定下一条执行路径。"}],
      explain:["把程序执行链画出来：输入数据进入变量；变量在某个内存区域或寄存器中表示；指针保存地址；函数调用改变栈帧；编译器把表达式转换成机器指令；CPU 执行指令并改变状态。","如果你能对一个简单程序画出内存布局、追踪指针值、解释函数调用和条件跳转，就已经建立了 CS107 的核心系统视角。"],
      code:{title:"综合追踪题",lang:"c",body:"#include <stdio.h>\n#include <stdlib.h>\n\nint add_one(int *p) {\n    *p += 1;\n    return *p;\n}\n\nint main(void) {\n    int count = 4;\n    int *copy = malloc(sizeof *copy);\n    if (copy == NULL) return 1;\n    *copy = count;\n    int result = add_one(copy);\n    printf(\"%d %d\\n\", count, result);\n    free(copy);\n    return 0;\n}",note:"请自己画出 main 和 add_one 的栈帧，以及 copy 指向的堆对象。"},
      takeaway:"复盘的标准不是能背术语，而是能从代码推导出运行时状态。",
      practice:[{q:"上面程序调用 add_one(copy) 后，count 的值是多少？",options:["4","5","未定义"],answer:0,why:"copy 指向堆上的独立 int；add_one 修改的是堆对象，不是 count。"},{q:"上面程序中谁释放了 copy 指向的堆内存？",options:["add_one","main 中的 free(copy)","操作系统在函数返回时自动释放"],answer:1,why:"堆对象不会因函数返回自动释放，示例由 main 负责 free。"}],
      agent:"把一次 Agent Run 当成一段程序执行：状态对象、临时变量、函数调用、工具返回值和持久化结果分别处于不同生命周期。能画出状态流，才能正确设计恢复机制。"
    },
    {
      id:"l21", lecture:"21", module:"m7", title:"Managing the Heap：动态内存管理", subtitle:"malloc 和 free 背后，运行时必须维护一套可复用的内存空间。", duration:"45 分钟", tags:["malloc","free","内存分配器"],
      question:"free 一块内存之后，为什么它不一定马上还给操作系统？",
      intro:["malloc 和 free 是程序看到的接口；真正的分配器需要维护哪些区域空闲、哪些区域已分配，以及如何满足下一次请求。","分配器的目标通常包括速度、空间利用率、碎片控制和线程安全。这些目标之间存在权衡。"],
      concepts:[{title:"Allocator",desc:"负责把较大的可用区域切分给请求，并回收释放的块。"},{title:"Fragmentation",desc:"空闲空间被切成不连续小块，可能导致大请求无法满足。"},{title:"Metadata",desc:"分配器需要记录块大小、状态或空闲链表关系。"},{title:"Reuse",desc:"释放的块通常先回到分配器，以便后续分配复用。"}],
      explain:["应用调用 free 后，分配器知道这块区域可以再次使用，但不一定会立即把内存归还给操作系统。它可能把块放回空闲链表或线程缓存，以降低未来分配的成本。","如果程序频繁申请和释放不同大小的块，可能产生外部碎片；如果分配器按固定大小类别管理，也可能出现内部碎片。分配器设计是在速度、利用率和复杂度之间做权衡。"],
      code:{title:"观察分配与释放的生命周期",lang:"c",body:"#include <stdlib.h>\n#include <string.h>\n\nint main(void) {\n    size_t count = 100;\n    int *values = malloc(count * sizeof *values);\n    if (values == NULL) return 1;\n\n    memset(values, 0, count * sizeof *values);\n    values[0] = 42;\n    free(values);\n    values = NULL;  // 避免继续通过旧指针误用\n    return 0;\n}",note:"计算 count * sizeof *values 时还要考虑整数乘法溢出；生产代码应在分配前验证大小计算。"},
      takeaway:"free 是把块交还给分配器，不等于立刻归还物理内存。内存占用曲线需要结合分配器行为理解。",
      practice:[{q:"free 后内存最可能发生什么？",options:["必然立刻归还操作系统","被分配器标记为可复用，具体是否归还系统取决于分配器策略","内容自动变成零"],answer:1,why:"free 结束对象生命周期并将块交回分配器，分配器可能缓存或合并。"},{q:"外部碎片指什么？",options:["空闲空间分散成不连续小块","对象内部字段太多","CPU 缓存命中率太高"],answer:0,why:"总空闲空间可能足够，但没有足够大的连续块满足请求。"}],
      agent:"长时间运行的 Runtime 需要区分业务对象增长、缓存保留和分配器保留内存。RSS 不下降不一定等于仍有活对象泄漏，但持续增长值得分析。"
    },
    {
      id:"l22", lecture:"22", module:"m7", title:"Heap Allocator：空闲块组织", subtitle:"分配器如何找到一块合适的空闲内存？", duration:"45 分钟", tags:["free list","分割","合并"],
      question:"当程序申请 24 字节时，分配器怎样从一堆大小不同的空闲块中选出一块？",
      intro:["一个简单分配器可以把空闲块串成链表。申请时遍历链表，找到满足大小要求的块；如果块太大，就分割成已分配部分和剩余空闲部分。","释放时，分配器把块重新放回空闲结构，并尝试与相邻空闲块合并，减少碎片。"],
      concepts:[{title:"Free List",desc:"记录当前可用内存块的链表或其他索引结构。"},{title:"First Fit",desc:"从头开始，选择第一个足够大的块。"},{title:"Best Fit",desc:"选择最接近请求大小的可用块，可能增加搜索成本。"},{title:"Coalescing",desc:"把地址相邻的空闲块合并成更大的块。"}],
      explain:["分配策略会影响搜索成本和碎片情况。First Fit 实现简单、搜索可能较快；Best Fit 尝试减少浪费，但搜索成本可能更高。实际分配器还会采用分桶、树、线程缓存等结构。","要合并相邻空闲块，分配器必须知道块的边界和大小。常见实现会在块附近保存元数据，例如头部记录块大小和分配状态。"],
      code:{title:"分配器策略伪代码",lang:"text",body:"allocate(request):\n  need = align(request + metadata_size)\n  block = find_first_free_block(need)\n  if block does not exist:\n    request_more_memory_from_system()\n  else if block.size - need >= minimum_split_size:\n    split block into allocated + free remainder\n  mark allocated block as used\n  return payload_address\n\nfree(pointer):\n  block = metadata_before(pointer)\n  mark block as free\n  merge with free physical neighbors when possible",note:"这是帮助理解的数据结构伪代码，不是可直接用于生产环境的内存分配器。"},
      takeaway:"分配器本质上是在维护一张“哪些地址区间可用”的地图，并通过策略平衡速度与空间利用率。",
      practice:[{q:"分配器为什么要分割一个较大的空闲块？",options:["减少内部浪费，让剩余空间还能被后续请求使用","让 CPU 频率提高","让指针变成整数"],answer:0,why:"切分后可以把所需部分分配出去，剩余部分继续作为空闲块。"},{q:"Coalescing 的目标是什么？",options:["把相邻空闲块合并，减少外部碎片","把所有对象复制到 Stack","压缩源代码"],answer:0,why:"合并相邻空闲块可以形成更大的连续可用空间。"}],
      agent:"任务运行时产生大量不同大小的临时对象时，分配模式会影响内存效率。批量生命周期、对象池和复用缓冲区，都是应用层对分配成本的回应。"
    },
    {
      id:"l23", lecture:"23", module:"m7", title:"Heap Allocator：对齐与完整性", subtitle:"分配器不仅要找到空间，还要保证地址布局符合机器要求。", duration:"40 分钟", tags:["对齐","块头","realloc"],
      question:"为什么分配器返回的地址需要满足对齐要求？",
      intro:["某些数据类型要求地址满足特定边界，例如 8 或 16 字节对齐。对齐能满足硬件访问要求，也能提升部分访问模式的效率。","分配器必须在元数据、对齐填充、用户 payload 和空闲块链接之间安排空间。"],
      concepts:[{title:"Alignment",desc:"地址是某个边界的整数倍，例如 8-byte aligned。"},{title:"Block Header",desc:"保存块大小、分配状态或其他管理信息的元数据。"},{title:"Payload",desc:"真正交给应用使用的内存区域。"},{title:"realloc",desc:"调整分配块大小；可能原地扩展，也可能分配新块并复制数据。"}],
      explain:["如果分配器的元数据占 8 字节，而用户请求 13 字节，返回地址还需要满足 16 字节对齐，那么实际块大小可能要向上取整，并预留元数据和填充空间。","realloc 不保证地址不变。如果原块后面空间足够，分配器可能原地扩展；否则可能申请新块、复制旧内容并释放旧块。因此调用 realloc 时，应该先用临时指针接收结果，避免失败后丢失旧地址。"],
      code:{title:"安全使用 realloc",lang:"c",body:"#include <stdlib.h>\n\nint grow(int **items, size_t new_count) {\n    int *tmp = realloc(*items, new_count * sizeof **items);\n    if (tmp == NULL) {\n        return -1;  // 原指针仍然有效\n    }\n    *items = tmp;\n    return 0;\n}",note:"还需要检查 new_count * sizeof **items 是否溢出。这里展示的是 realloc 的指针处理习惯。"},
      takeaway:"对齐、元数据和 payload 共同决定真实块布局；申请大小不等于分配器实际占用大小。",
      practice:[{q:"为什么不能直接 items = realloc(items, size)？",options:["语法不合法","如果 realloc 失败，原指针会丢失，造成泄漏","realloc 一定会释放原对象"],answer:1,why:"先写入临时指针，成功后再替换原指针。"},{q:"16 字节对齐意味着什么？",options:["地址是 16 的倍数","对象长度必须是 16 个字符","指针宽度为 16 bit"],answer:0,why:"对齐约束作用于地址，不等于对象长度或指针位宽。"}],
      agent:"大模型推理会分配大量张量、KV cache 和临时 buffer。理解对齐、内存池与复用机制，有助于读懂推理引擎的内存优化。"
    },
    {
      id:"l24", lecture:"24", module:"m8", title:"Optimization：先测量，再优化", subtitle:"优化不是让代码看起来更聪明，而是让真实工作负载更快。", duration:"40 分钟", tags:["性能分析","profiling","优化"],
      question:"一个函数变慢了，应该先改代码，还是先找出时间花在哪里？",
      intro:["性能优化最容易犯的错误，是凭感觉修改代码。真正可靠的流程是建立基线、测量、定位热点、提出假设、做最小改动，再用相同工作负载复测。","优化还要考虑正确性。更快但结果错误的程序不是优化成功。"],
      concepts:[{title:"Benchmark",desc:"在可重复条件下测量程序表现，记录输入规模和环境。"},{title:"Profiler",desc:"分析时间或资源消耗集中在哪些函数和调用路径。"},{title:"Hot Path",desc:"执行频率高或成本占比大的代码路径。"},{title:"Amdahl's Law",desc:"整体加速受未优化部分限制；只优化很小一段，收益有限。"}],
      explain:["先确认瓶颈属于 CPU、内存、I/O、锁竞争还是网络等待。不同瓶颈需要不同工具和优化方法。对 CPU 热点可以使用 profiler；对内存错误可用 Valgrind；对服务延迟要结合 trace 和分段耗时。","每次只改变一个关键因素，并保持输入、环境和测量方法一致。多次测量并关注分布，而不是只看一次最快结果。"],
      code:{title:"一个简单的可重复计时框架",lang:"python",body:"from time import perf_counter\n\ndef benchmark(fn, rounds=7):\n    samples = []\n    for _ in range(rounds):\n        start = perf_counter()\n        fn()\n        samples.append(perf_counter() - start)\n    samples.sort()\n    return {\"median_seconds\": samples[len(samples) // 2],\n            \"min_seconds\": samples[0]}\n\n# benchmark(lambda: workload())",note:"微基准要防止输入过小、缓存状态不同、后台负载干扰和测量开销主导结果。"},
      takeaway:"性能优化是实验过程：基线、定位、假设、改动、复测。没有测量就没有可靠结论。",
      practice:[{q:"优化一个服务前最重要的第一步是什么？",options:["立即重写最慢的函数","建立可重复的性能基线并定位瓶颈","先增加机器数量"],answer:1,why:"没有基线和瓶颈定位，就无法判断改动是否有效。"},{q:"Amdahl 定律提醒我们什么？",options:["整体加速受未优化部分限制","所有代码都能无限加速","缓存总是比寄存器慢"],answer:0,why:"系统中未被加速的部分会限制整体收益。"}],
      agent:"你之前排查 Chief 回复延迟时，把请求等待、轮询、收尾落库和前端推送拆开计时，就是系统性能分析的正确思路。不要只盯模型耗时。"
    },
    {
      id:"l25", lecture:"25", module:"m8", title:"阶段复盘：性能思维", subtitle:"从“感觉慢”变成“知道慢在哪里”。", duration:"25 分钟", tags:["复习","性能方法"],
      question:"如何证明一次优化真的改善了系统，而不是只是让某次请求更快？",
      intro:["本讲是原创复盘单元。我们把性能测量、热点分析、复杂度、内存和缓存放在一起，形成一套可以用于真实服务的排查方法。"],
      concepts:[{title:"Latency",desc:"一次请求完成所需时间，通常需要观察 p50、p95、p99。"},{title:"Throughput",desc:"单位时间内完成的工作量。"},{title:"Resource Cost",desc:"CPU、内存、网络、磁盘和外部服务资源消耗。"},{title:"Regression",desc:"优化后其他场景变慢或资源消耗增加，需要回归验证。"}],
      explain:["平均延迟会掩盖长尾问题。一个 Agent 任务可能包含多次模型调用、MCP 请求和数据库往返；即使每一步只偶尔慢一点，串行累积后也可能显著拉高 p95。","一次有效的性能报告至少应记录测试环境、负载模型、样本数、基线、改动、前后指标和副作用。这样团队才能复现结果并判断是否值得上线。"],
      code:{title:"性能实验记录模板",lang:"text",body:"目标：降低 Agent Run 的端到端延迟\n工作负载：固定任务集，固定并发数\n基线：p50 / p95 / p99 / throughput / CPU / memory\n定位：模型等待、工具调用、数据库、调度、SSE 收尾\n改动：一次只改一个关键变量\n复测：相同负载，重复多轮\n结论：收益、置信度、副作用、回滚条件",note:"把性能结论写成可复现的实验记录，而不是一句“优化后快了”。"},
      takeaway:"性能报告应该让另一个工程师能够复现你的结论，并知道什么时候不该采用这项优化。",
      practice:[{q:"为什么只看平均延迟不够？",options:["平均值会掩盖长尾请求","平均值不能做加法","平均值只能用于数据库"],answer:0,why:"p95/p99 能显示少数极慢请求对体验的影响。"},{q:"性能实验一次最好改变多少个关键因素？",options:["尽可能多","一次一个，便于归因","完全不记录改动"],answer:1,why:"控制变量有助于判断改动和指标变化之间的关系。"}],
      agent:"对 Agent Runtime 来说，端到端延迟必须拆成模型、工具、调度、数据库、流式传输和前端呈现等阶段。分段 trace 才能定位真正瓶颈。"
    },
    {
      id:"l26", lecture:"26", module:"m8", title:"Caching 与 Memory Hierarchy", subtitle:"为什么连续访问相邻数据，通常比随机访问更快？", duration:"45 分钟", tags:["缓存","局部性","内存层级"],
      question:"CPU 为什么不直接每次都去主内存取数据？",
      intro:["处理器速度和主存访问速度存在差距。现代系统通过寄存器、多个级别的缓存和主存组成层级结构，让常用数据尽可能靠近 CPU。","缓存有效的关键在于程序访问数据通常具有局部性：刚访问过的数据可能再次访问，附近的数据也可能很快被访问。"],
      concepts:[{title:"Temporal Locality",desc:"时间局部性：最近访问过的数据，未来可能再次访问。"},{title:"Spatial Locality",desc:"空间局部性：访问某个地址后，附近地址可能很快被访问。"},{title:"Cache Line",desc:"缓存和主存之间传输的连续数据块。"},{title:"Cache Miss",desc:"所需数据不在当前缓存层，需要从更低层获取。"}],
      explain:["数组顺序遍历通常有较好的空间局部性：读取一个元素时，缓存可能同时带入相邻元素所在的 cache line。链表随机跳转则可能导致每次访问都要等待不同内存位置。","缓存命中率只是性能的一部分。还要考虑 miss penalty、预取、写策略、多核一致性和工作集大小。优化数据布局时，应该通过基准和 profiler 验证。"],
      code:{title:"比较连续数组与指针链表的访问",lang:"c",body:"// 思考：下面两种访问模式的局部性有何不同？\nfor (size_t i = 0; i < n; i++) {\n    sum += array[i];\n}\n\nfor (Node *p = head; p != NULL; p = p->next) {\n    sum += p->value;\n}\n\n// 两者复杂度都是 O(n)，但实际缓存行为可能不同。",note:"复杂度相同不代表实际耗时相同。数据布局和访问模式会显著影响缓存命中。"},
      takeaway:"缓存把常用数据放得更近；连续访问和重复访问通常能利用时间与空间局部性。",
      practice:[{q:"连续扫描数组主要利用哪种局部性？",options:["空间局部性","只有时间局部性","没有局部性"],answer:0,why:"访问一个元素后，紧邻的元素也很可能被访问。"},{q:"链表遍历可能比数组遍历慢的原因之一是什么？",options:["链表每次跳到不连续地址，缓存局部性较差","链表的 Big-O 一定是 O(n²)","数组不能放进缓存"],answer:0,why:"指针追踪会让内存访问分散，增加 cache miss 风险。"}],
      agent:"向量数据库、Embedding 批处理、KV cache 和模型推理都受内存访问模式影响。很多性能优化不是减少算术，而是减少数据搬运。"
    },
    {
      id:"l27", lecture:"27", module:"m8", title:"Wrap-up：建立完整的机器模型", subtitle:"把程序、数据、内存、指令和性能放进同一张图。", duration:"30 分钟", tags:["总结","综合应用"],
      question:"当一个程序出现 Bug、崩溃或性能问题时，你现在应该从哪些层次分析？",
      intro:["CS107 的学习旅程从 C 语言出发，最后回到一个更成熟的工程视角：程序不是一串抽象语句，而是数据在地址空间中的布局，以及处理器对机器状态的连续更新。","你不需要每天手写汇编，但应该能够读懂简单的机器级行为，理解内存生命周期，并知道性能为什么会受到数据布局和访问模式影响。"],
      concepts:[{title:"Representation",desc:"类型决定如何解释位模式；整数和指针都有宽度与边界。"},{title:"Address Space",desc:"代码、数据、栈和堆共同构成进程的虚拟地址空间。"},{title:"Execution",desc:"CPU 通过寄存器、ALU、内存访问和跳转执行程序。"},{title:"Performance",desc:"算法复杂度之外，编译优化、缓存和内存访问同样重要。"}],
      explain:["把一段程序放进完整模型：编译器将源码转为机器指令；操作系统装载程序并建立地址空间；函数调用使用栈帧；动态对象由堆分配器管理；CPU 从寄存器和缓存层级获取数据并执行指令；性能取决于算法、数据布局和访问模式。","下一阶段学习 CS111 时，你会把单个进程内部的执行扩展到进程、线程和调度；学习 CS144 时，再把单机程序扩展到网络中的通信。CS107 为后续系统课程提供共同语言。"],
      code:{title:"最终自测：用一段话解释程序运行",lang:"text",body:"给定一个 C 程序，请尝试解释：\n1. 源码如何变成可执行文件？\n2. 全局变量、局部变量、动态对象在哪里？\n3. 指针保存什么，何时会失效？\n4. 函数调用如何传参并返回？\n5. if / loop 如何变成控制流？\n6. 为什么数组顺序访问可能更快？\n7. 如何测量并证明一次优化有效？",note:"如果你能不看笔记讲清楚这七点，并能写小程序验证，CS107 的核心目标就基本达成。"},
      takeaway:"理解机器，不是为了离开应用开发，而是为了在遇到复杂问题时，知道系统到底发生了什么。",
      practice:[{q:"CS107 建立的最重要能力是什么？",options:["背诵所有 x86 指令","从源代码追踪到数据表示、内存布局、机器执行和性能","只会写 C 语言"],answer:1,why:"课程目标是形成程序员对计算机系统的准确模型。"},{q:"学习 CS111 时，CS107 哪些知识会继续用到？",options:["进程地址空间、内存、函数调用和机器执行","只有字符串函数","只有十六进制表示"],answer:0,why:"操作系统管理的对象就是程序、内存、执行和硬件资源。"}],
      agent:"把 CS107 的系统模型带回 Agent 工程：模型调用只是系统的一部分。运行时还涉及进程、内存、网络、数据库、调度、权限和性能。后续课程会逐层补齐这些能力。"
    }
  ],
  labs: [
    {id:"lab0", number:"00", title:"搭建 C 开发环境", subtitle:"编译、运行、调试一个最小程序", module:"m1", tasks:["安装 gcc 或 clang，并确认版本。","使用 -Wall -Wextra -g 编译一个 C 程序。","用 GDB 或 LLDB 设置断点并查看变量。","使用 file 和 objdump 查看可执行文件信息。"],deliverable:"提交一个 README：写清楚系统环境、编译命令、调试截图或终端输出。",acceptance:"程序能编译运行；能解释编译命令中的警告、调试和输出文件参数。"},
    {id:"lab1", number:"01", title:"Bit Lab：位字段解码器", subtitle:"用掩码解析一个 16 位状态字", module:"m2", tasks:["定义 16 位状态字段：低 4 位为类型，中间 4 位为级别，高 8 位为标志。","实现读取字段、设置字段和清除字段的函数。","写测试覆盖 0、最大值和边界位。","说明 signed/unsigned 对结果的影响。"],deliverable:"一个可运行的 C 程序和至少 8 个测试用例。",acceptance:"所有字段解析正确；移位位数合法；使用固定宽度无符号整数。"},
    {id:"lab2", number:"02", title:"Safe String：安全字符串处理", subtitle:"实现带容量约束的字符串工具", module:"m3", tasks:["实现带目标容量参数的 copy 函数。","处理 NULL、空字符串、容量不足和完全匹配边界。","实现一个安全的 token 分割或字段提取函数。","使用 AddressSanitizer 或 Valgrind 检查内存访问。"],deliverable:"源代码、测试输入和测试结果。",acceptance:"不会越界写；所有字符串都正确终止；错误路径有明确返回值。"},
    {id:"lab3", number:"03", title:"Pointer Lab：内存寻址练习", subtitle:"通过地址和指针操作数组与结构体", module:"m4", tasks:["实现 swap(int *a, int *b)。","使用指针遍历数组，不使用下标。","打印数组元素地址，观察地址步长。","构造一个结构体，计算字段地址偏移。"],deliverable:"一份带内存地址观察输出的 C 程序。",acceptance:"能解释指针加一的步长；不返回局部变量地址；正确处理 NULL。"},
    {id:"lab4", number:"04", title:"Generic Vector：泛型容器", subtitle:"实现一个基于 void* 或原始字节的动态数组", module:"m5", tasks:["设计 vector 结构，记录长度、容量和元素大小。","实现初始化、push、get 和 destroy。","处理容量扩张和分配失败。","说明容器是否复制元素，以及谁负责元素内部资源。"],deliverable:"一个能存放 int 或简单 struct 的动态数组。",acceptance:"扩容后数据正确；内存释放完整；接口所有权规则写清楚。"},
    {id:"lab5", number:"05", title:"Trust Boundary：安全参数解析", subtitle:"把不可信输入变成经过验证的动作参数", module:"m6", tasks:["解析一组外部传入的字段。","检查长度、范围、枚举值和必填字段。","区分格式合法与业务授权。","为拒绝路径编写测试。"],deliverable:"一个独立的输入校验模块和威胁边界说明。",acceptance:"无效输入不能进入执行函数；权限检查基于服务端身份与资源数据。"},
    {id:"lab6", number:"06", title:"Mini Allocator：迷你内存分配器", subtitle:"模拟 free list、分割与相邻块合并", module:"m7", tasks:["在固定大小的 byte arena 中管理内存块。","实现 first-fit 分配。","实现释放并标记空闲块。","实现相邻空闲块合并，并统计碎片。"],deliverable:"分配器模拟器、测试场景和内存块状态输出。",acceptance:"连续分配/释放后无重叠分配；合并后可满足更大的请求；边界检查完整。"}
  ],
  resources:[
    {label:"Stanford CS107 官方课程主页",url:"https://web.stanford.edu/class/cs107/",desc:"查看官方 Lecture、Assignments、Labs、Handouts 与课程更新。"},
    {label:"官方 Syllabus",url:"https://web.stanford.edu/class/cs107/syllabus",desc:"课程目标、先修要求和学习范围。"},
    {label:"官方 Resources",url:"https://web.stanford.edu/class/cs107/resources/",desc:"GDB、Valgrind、C 标准库、x86-64 与 Unix 工具参考。"},
    {label:"Computer Systems: A Programmer’s Perspective",url:"https://csapp.cs.cmu.edu/3e/home.html",desc:"Bryant 与 O’Hallaron 的计算机系统教材，适合配合课程深入阅读。"},
    {label:"Essential C",url:"https://cslibrary.stanford.edu/101/",desc:"Stanford 推荐的 C 语言参考材料。"}
  ],
  disclaimer:"本网站是独立制作的中文自学辅助材料，与 Stanford University 无隶属关系。课程讲解、示例代码和练习均为原创整理；Stanford 官方讲义、视频、作业和其他受版权保护材料不在本站复制或重新分发。请通过官方链接访问原始资源。"
};

  var branches=[
    {id:'engineering',num:'01',title:'编程与软件工程',sub:'已有软件工程基础，是进入机器人领域的起点。',groups:[
      {title:'编程与工程',nodes:[
        {id:'python',title:'Python 工程开发',desc:'语法、模块、异步、调试和项目组织。',status:'experience',evidence:'已有 Python / Agent Runtime 工程经验。'},
        {id:'backend',title:'后端与系统工程',desc:'API、数据库、任务调度、日志、监控和服务集成。',status:'experience',evidence:'已有全栈与后端项目经验。'},
        {id:'agent-runtime',title:'Agent Runtime',desc:'模型网关、工具执行、上下文管理、任务状态和恢复。',status:'experience',evidence:'已有实际开发经验；可靠性机制继续深入。'},
        {id:'git-linux',title:'Git、Linux 与环境管理',desc:'命令行、版本控制、进程、环境与部署。',status:'exposed',evidence:'有使用经验，机器人开发中需要更熟练。'},
        {id:'cpp',title:'C++',desc:'理解内存、引用、类、编译和性能；后续用于 ROS 2 与机器人算法。',status:'todo',evidence:'尚未建立系统学习记录。'},
        {id:'numpy',title:'NumPy 与数值计算',desc:'数组、矩阵运算、广播和数值计算。',status:'todo',evidence:'作为数学与机器人算法实践工具。'}
      ]}
    ]},
    {id:'agent',num:'02',title:'LLM 与 Agent',sub:'已有应用工程经验，但模型原理、检索评估和安全还需系统化。',groups:[
      {title:'LLM 基础',nodes:[
        {id:'prompt-context',title:'Prompt、Token 与 Context',desc:'理解上下文窗口、输入输出 Token 和提示词对生成的影响。',status:'exposed',evidence:'已接触并能解释基本用途。'},
        {id:'transformer',title:'Transformer 与 Attention',desc:'理解 Token 表示、Q/K/V、自注意力和 Transformer 层。',status:'exposed',evidence:'已有初步概念，底层机制需补强。'},
        {id:'training-stages',title:'预训练、后训练与推理',desc:'区分模型能力形成、行为对齐和推理时能力激发。',status:'exposed',evidence:'已讨论，训练机制还需系统学习。'},
        {id:'icl-cot',title:'In-context Learning 与 CoT',desc:'理解示例如何影响模型当前任务表现，以及推理提示的边界。',status:'exposed',evidence:'已接触，概念边界需巩固。'}
      ]},
      {title:'Agent 与检索',nodes:[
        {id:'tool-calling',title:'Tool Calling / MCP',desc:'工具 Schema、调用请求、结果关联、工具执行和权限边界。',status:'experience',evidence:'已有 MCP / 工具集成工程经验。'},
        {id:'agent-loop',title:'Agent Loop 与 Planning',desc:'模型决策、工具反馈、继续执行、终止条件和预算控制。',status:'exposed',evidence:'已学习基本循环，需深入规划机制。'},
        {id:'rag',title:'RAG 基础流程',desc:'切分、索引、召回、排序、上下文组装和生成。',status:'exposed',evidence:'已学过 RAG 基础。'},
        {id:'embedding-bm25',title:'Embedding、BM25 与混合检索',desc:'区分切分与向量化，理解稀疏检索、稠密检索和结果融合。',status:'exposed',evidence:'已接触，Embedding 原理和检索算法需巩固。'},
        {id:'reranker-ann',title:'Reranker、ANN 与 RRF',desc:'理解粗召回、精排序、近似最近邻和排名融合。',status:'todo',evidence:'尚未系统学习。'},
        {id:'rag-eval',title:'RAG Evaluation',desc:'Recall@K、Precision@K、MRR、NDCG 与检索数据集。',status:'todo',evidence:'尚未系统学习。'},
        {id:'agent-eval',title:'Agent Evals 与 Observability',desc:'任务成功率、轨迹评估、Trace、失败分类和回归测试。',status:'exposed',evidence:'有工程实践问题，评估体系需补齐。'},
        {id:'agent-security',title:'Agent Security',desc:'提示注入、不可信输入、权限、工具参数验证和沙箱。',status:'exposed',evidence:'已有安全设计讨论，需系统学习。'}
      ]}
    ]},
    {id:'math',num:'03',title:'数学基础',sub:'当前最重要的基础缺口；通过机器人任务学习，不孤立刷公式。',groups:[
      {title:'线性代数与空间几何',nodes:[
        {id:'vectors',title:'向量、点积与范数',desc:'表示位置、方向、速度，计算夹角和距离。',status:'todo',evidence:'自评数学基础尚未建立。'},
        {id:'matrices',title:'矩阵与线性变换',desc:'理解矩阵乘法、旋转、缩放和坐标变换。',status:'todo',evidence:'机器人位姿和运动学的基础。'},
        {id:'3d-geometry',title:'三维几何与坐标系',desc:'世界、机器人、相机和末端执行器坐标系。',status:'todo',evidence:'当前第一批需要掌握的内容。'},
        {id:'pose',title:'位姿 Pose 与旋转表示',desc:'位置 + 朝向；理解欧拉角、旋转矩阵和四元数的用途。',status:'todo',evidence:'当前机器人学入门重点。'}
      ]},
      {title:'微积分、概率与优化',nodes:[
        {id:'calculus',title:'导数、偏导数与梯度',desc:'理解变化率，以及参数如何朝降低误差的方向更新。',status:'todo',evidence:'机器学习和控制的数学基础。'},
        {id:'chain-rule',title:'链式法则与反向传播数学',desc:'理解多个函数连接时，误差如何向前面的参数传递。',status:'todo',evidence:'学习神经网络训练前需要掌握。'},
        {id:'probability',title:'概率、条件概率与贝叶斯',desc:'表达不确定性，并根据新观测更新判断。',status:'todo',evidence:'机器人定位和传感器融合的重要基础。'},
        {id:'statistics',title:'随机变量、期望、方差与高斯分布',desc:'理解噪声、测量误差和数据分布。',status:'todo',evidence:'机器人感知与状态估计需要。'},
        {id:'optimization',title:'优化基础',desc:'理解目标函数、约束、局部最优和数值优化。',status:'todo',evidence:'用于轨迹优化、模型训练和机器人决策。'}
      ]}
    ]},
    {id:'ml',num:'04',title:'机器学习与深度学习',sub:'需要从概念走向能实现、能训练、能解释。',groups:[
      {title:'机器学习基础',nodes:[
        {id:'ml-basics',title:'监督学习与无监督学习',desc:'理解数据、特征、标签、训练集和测试集。',status:'exposed',evidence:'已接触基础概念，需形成完整知识体系。'},
        {id:'loss-generalization',title:'Loss、泛化与过拟合',desc:'理解模型如何衡量错误，以及为什么训练集表现不等于真实能力。',status:'todo',evidence:'需要结合代码和实验学习。'},
        {id:'gradient-descent',title:'梯度下降与优化器',desc:'理解 SGD、Momentum、Adam 如何更新模型参数。',status:'todo',evidence:'机器学习核心基础。'}
      ]},
      {title:'深度学习与框架',nodes:[
        {id:'neural-net',title:'神经网络与反向传播',desc:'从单层网络开始，理解前向计算、损失和梯度更新。',status:'todo',evidence:'自评尚未系统学习。'},
        {id:'pytorch',title:'PyTorch：Tensor、Autograd、训练循环',desc:'能独立写出数据、模型、损失、优化器和训练循环。',status:'todo',evidence:'自评尚未使用 PyTorch。'},
        {id:'computer-vision',title:'计算机视觉',desc:'图像、目标检测、分割、深度估计和视觉表征。',status:'later',evidence:'机器人感知方向的后续重点。'},
        {id:'reinforcement-learning',title:'强化学习',desc:'状态、动作、奖励、策略、价值函数和环境交互。',status:'later',evidence:'后续用于 Robot Learning。'},
        {id:'imitation-learning',title:'模仿学习与行为克隆',desc:'从人类或专家演示数据中学习机器人动作。',status:'later',evidence:'VLA 与机器人操作的重要基础。'}
      ]}
    ]},
    {id:'robotics',num:'05',title:'机器人学基础',sub:'从数字智能走向物理行动的关键桥梁。',groups:[
      {title:'机器人本体与运动',nodes:[
        {id:'robot-state',title:'关节、自由度 DOF 与机器人状态',desc:'理解关节位置、速度、力矩，以及机械臂的自由度。',status:'todo',evidence:'第一个仿真实践要读取的状态。'},
        {id:'forward-kinematics',title:'正运动学',desc:'已知各关节角度，计算机械臂末端在哪里。',status:'todo',evidence:'机械臂运动的基础。'},
        {id:'inverse-kinematics',title:'逆运动学',desc:'给定末端目标位置，求机械臂应该怎样转动。',status:'todo',evidence:'抓取任务的关键算法。'},
        {id:'dynamics',title:'机器人动力学',desc:'理解质量、惯性、力、力矩与运动之间的关系。',status:'todo',evidence:'后续控制与物理交互需要。'}
      ]},
      {title:'感知、规划与控制',nodes:[
        {id:'sensors',title:'相机、深度相机、LiDAR 与 IMU',desc:'理解传感器测量什么，以及误差从哪里来。',status:'todo',evidence:'尚未系统学习。'},
        {id:'state-estimation',title:'定位与状态估计',desc:'融合传感器信息，估计机器人和物体当前状态。',status:'todo',evidence:'SLAM 和导航的前置知识。'},
        {id:'astar',title:'路径规划：A* 与避障基础',desc:'在地图中寻找路径，考虑障碍和代价。',status:'exposed',evidence:'做过仓库机器人 A* / 避碰仿真，需补算法原理和局限。'},
        {id:'motion-planning',title:'运动规划与碰撞检测',desc:'为机械臂生成连续、无碰撞、可执行的轨迹。',status:'todo',evidence:'与二维路径规划不同，涉及关节空间和动力学约束。'},
        {id:'control',title:'反馈控制与 PID',desc:'根据目标与实际状态的误差，持续修正动作。',status:'todo',evidence:'机器人稳定执行动作的基础。'},
        {id:'slam',title:'SLAM',desc:'机器人一边定位，一边构建周围环境地图。',status:'later',evidence:'移动机器人自主导航的重要方向。'}
      ]},
      {title:'机器人软件系统',nodes:[
        {id:'ros2',title:'ROS 2：Node、Topic、Service、Action',desc:'理解机器人软件模块如何通信和组织。',status:'todo',evidence:'尚未开始正式学习。'},
        {id:'tf2',title:'TF2 与坐标变换树',desc:'管理机器人、相机、底盘和末端执行器之间的坐标关系。',status:'todo',evidence:'ROS 2 机器人系统的重要工具。'},
        {id:'mujoco',title:'MuJoCo 物理仿真',desc:'加载机器人模型、运行物理仿真、读取状态并施加控制。',status:'todo',evidence:'已选为第一个仿真平台，尚未确认安装完成。'}
      ]}
    ]},
    {id:'physical',num:'06',title:'Physical AI 与具身智能',sub:'长期研究方向：让机器人从数据和交互中学习，在真实环境中完成任务。',groups:[
      {title:'基础模型与决策',nodes:[
        {id:'vlm',title:'VLM：视觉语言模型',desc:'把图像与语言联系起来，理解场景和任务指令。',status:'exposed',evidence:'知道方向，尚未做模型实践。'},
        {id:'vla',title:'VLA：视觉语言动作模型',desc:'将视觉、语言和动作输出结合，让模型产生机器人行为。',status:'later',evidence:'长期核心方向。'},
        {id:'world-models',title:'World Models',desc:'学习环境动态，预测动作可能造成的后果。',status:'later',evidence:'长期研究方向。'},
        {id:'foundation-models',title:'Robot Foundation Models',desc:'理解通用机器人模型如何跨任务、物体和环境迁移。',status:'later',evidence:'需要先具备机器人和深度学习基础。'}
      ]},
      {title:'机器人学习与现实迁移',nodes:[
        {id:'robot-rl',title:'Robot Reinforcement Learning',desc:'通过环境交互和奖励信号学习动作策略。',status:'later',evidence:'先学习机器学习和机器人控制。'},
        {id:'sim2real',title:'Sim-to-Real',desc:'处理仿真与真实世界在物理、视觉和传感器上的差异。',status:'later',evidence:'后期真实机器人部署重点。'},
        {id:'safety',title:'机器人安全与约束执行',desc:'限制速度、力、工作空间和危险动作，保证可验证的执行边界。',status:'later',evidence:'从仿真进入真实硬件前必须深入。'}
      ]}
    ]}
  ];

  var milestones=[
    {id:'m0',title:'M0 · 环境启动',desc:'安装 MuJoCo，成功打开仿真 Viewer。'},
    {id:'m1',title:'M1 · 认识机器人',desc:'加载 Franka Panda，查看关节数量、自由度和模型结构。'},
    {id:'m2',title:'M2 · 读取并控制状态',desc:'用 Python 读取关节位置，并控制一个关节完成简单运动。'},
    {id:'m3',title:'M3 · 搭建任务场景',desc:'加入桌面、杯子和托盘，理解物体的位置与碰撞。'},
    {id:'m4',title:'M4 · 视觉定位',desc:'获取相机图像，识别目标并估计其空间位置。'},
    {id:'m5',title:'M5 · 抓取与放置',desc:'完成一次可重复的抓取、搬运和放置。'},
    {id:'m6',title:'M6 · 接入 Robot Agent',desc:'把自然语言任务转换成受约束的机器人技能调用。'},
    {id:'m7',title:'M7 · 闭环自主执行',desc:'验证动作结果，失败时观察、调整并重新规划。'}
  ];
var prerequisites=[
 ['python','numpy'],['python','cpp'],['vectors','matrices'],['vectors','3d-geometry'],['matrices','3d-geometry'],['3d-geometry','pose'],['matrices','pose'],['pose','robot-state'],
 ['robot-state','forward-kinematics'],['pose','forward-kinematics'],['forward-kinematics','inverse-kinematics'],['inverse-kinematics','motion-planning'],['dynamics','control'],['motion-planning','control'],
 ['sensors','state-estimation'],['pose','state-estimation'],['state-estimation','slam'],['cpp','ros2'],['ros2','tf2'],['robot-state','mujoco'],
 ['calculus','gradient-descent'],['chain-rule','neural-net'],['ml-basics','neural-net'],['gradient-descent','neural-net'],['neural-net','pytorch'],['numpy','pytorch'],['pytorch','computer-vision'],['computer-vision','vlm'],
 ['tool-calling','agent-loop'],['prompt-context','agent-loop'],['vlm','vla'],['imitation-learning','vla'],['reinforcement-learning','robot-rl'],['mujoco','robot-rl'],['motion-planning','safety'],['control','safety'],['robot-rl','sim2real'],['mujoco','sim2real'],
 ['embedding-bm25','rag'],['rag','reranker-ann'],['rag','rag-eval'],['agent-loop','agent-eval'],['agent-security','safety']
];
var phaseData=[
 {id:'p1',kicker:'PHASE 01 · START HERE',title:'空间与数学直觉',desc:'先让机器人“知道自己在哪里”。通过仿真里的真实问题学习数学，不做脱离场景的公式堆积。',nodes:['vectors','matrices','3d-geometry','pose','robot-state'],tasks:['向量、矩阵与点积','世界坐标系、机器人坐标系','位置与朝向：Pose','关节、自由度与状态'],duration:'第 1～3 周',deliver:'能解释机器人和目标物体的位置、朝向，并读懂仿真中的关节状态。'},
 {id:'p2',kicker:'PHASE 02 · SIMULATION',title:'仿真与机器人运动',desc:'先让机械臂在虚拟世界中出现、读取状态、执行一个可重复动作。',nodes:['python','numpy','mujoco','robot-state','forward-kinematics'],tasks:['安装 MuJoCo 并加载 Franka Panda','读取关节位置和速度','理解正运动学','控制一个关节完成简单运动'],duration:'第 1～6 周并行推进',deliver:'能够运行仿真、读取机器人状态，并让机械臂完成简单运动。'},
 {id:'p3',kicker:'PHASE 03 · KINEMATICS',title:'运动学、规划与控制',desc:'解决“如何从当前位置安全地到达目标位置”。',nodes:['inverse-kinematics','dynamics','motion-planning','control','astar'],tasks:['逆运动学与关节空间','碰撞检测和轨迹规划','反馈控制与 PID','比较路径规划与运动规划'],duration:'第 2～3 个月',deliver:'给定一个目标位姿，生成可执行且无碰撞的动作轨迹。'},
 {id:'p4',kicker:'PHASE 04 · ROBOT SYSTEM',title:'ROS 2 与系统集成',desc:'理解机器人软件模块如何交换状态、请求动作和管理坐标。',nodes:['cpp','ros2','tf2','sensors'],tasks:['Node / Topic / Service / Action','TF2 坐标变换树','相机、深度相机、IMU','把仿真控制封装成 Robot Skill'],duration:'第 2～4 个月',deliver:'能把感知、规划和控制组织成可通信的机器人软件节点。'},
 {id:'p5',kicker:'PHASE 05 · PERCEPTION',title:'视觉感知与状态估计',desc:'让机器人从图像和传感器中判断物体在哪里、自己处于什么状态。',nodes:['computer-vision','state-estimation','slam','probability','statistics'],tasks:['相机模型与标定','目标检测与分割','三维位置估计','传感器噪声与状态估计'],duration:'第 3～5 个月',deliver:'从相机观测中识别目标，并估计其在机器人坐标系中的位置。'},
 {id:'p6',kicker:'PHASE 06 · ROBOT AGENT',title:'语言驱动的机器人 Agent',desc:'将自然语言任务转换为受约束的机器人技能，再通过观测验证动作结果。',nodes:['vlm','vla','tool-calling','agent-loop','agent-runtime','agent-security'],tasks:['语言任务理解与任务分解','VLM 场景理解','Skill API 与动作参数校验','执行反馈、失败检测与重规划'],duration:'第 5～8 个月',deliver:'能用自然语言指挥机器人完成一项多步骤仿真任务。'},
 {id:'p7',kicker:'PHASE 07 · ROBOT LEARNING',title:'具身学习与现实迁移',desc:'进一步研究机器人如何从演示和环境交互中学习新技能。',nodes:['pytorch','reinforcement-learning','imitation-learning','robot-rl','world-models','sim2real','safety'],tasks:['PyTorch 与神经网络训练','行为克隆与模仿学习','强化学习基础','Sim-to-Real 与安全约束'],duration:'第 8 个月以后',deliver:'理解并尝试训练一个机器人策略，评估其在不同环境中的泛化表现。'}
];

const titlesEN='Python engineering|Backend systems|Agent runtime|Git and Linux|C++|Numerical computing with NumPy|Prompts, tokens and context|Transformers and attention|Training and inference|In-context learning and CoT|Tool calling and MCP|Agent loops and planning|RAG pipeline|Embeddings, BM25 and hybrid search|Reranking, ANN and RRF|RAG evaluation|Agent evals and observability|Agent security|Vectors and norms|Matrices and linear maps|3D geometry|Pose and rotation|Derivatives and gradients|Chain rule and backpropagation|Probability and Bayes’ rule|Random variables and distributions|Optimization|Supervised and unsupervised learning|Loss and generalization|Gradient descent|Neural networks|PyTorch training loop|Computer vision|Reinforcement learning|Imitation learning|Joints and degrees of freedom|Forward kinematics|Inverse kinematics|Robot dynamics|Cameras, LiDAR and IMUs|Localization and state estimation|A* and obstacle avoidance|Motion planning|Feedback control and PID|SLAM|ROS 2|TF2 and frames|MuJoCo simulation|Vision-language models|Vision-language-action models|World models|Robot foundation models|Robot reinforcement learning|Sim-to-real|Safety constraints'.split('|')
const lessonsEN='Computer systems|Unix and C tools|Integers, bits and bytes|Bitwise operators|Integer limits|C strings|Buffers and boundaries|Pointers|Stack and heap|Generics and void*|Callbacks|Function pointers|x86-64 instructions|Addressing modes|Tracing C instructions|The ALU|Condition codes|Function calls|Privacy and trust|Review · C to machine code|Dynamic memory|Free blocks|Alignment and integrity|Measuring performance|Review · Performance|Caching and memory|The machine model|C development setup|Bit field decoder|Safe strings|Pointer addressing|Generic vector|Trust boundaries|Mini allocator'.split('|')
let useEnglish=false;try{
 if(JSON.parse(localStorage.getItem('emberLang'))==='en'){useEnglish=true;
 branches.flatMap(b=>b.groups.flatMap(g=>g.nodes)).forEach((n,i)=>n.title=titlesEN[i])
 course.lessons.concat(course.labs).forEach((n,i)=>n.title=lessonsEN[i])
 }
}catch{}

const summariesEN=[
'Build, debug and organize asynchronous Python applications.',
'Connect services, APIs, databases, scheduling and monitoring.',
'Manage model calls, tools, context, persistent state and recovery.',
'Work with version control, processes, environments and deployment.',
'Use types, objects and resource lifetimes in robotics software.',
'Represent numerical data as arrays and apply vectorized operations.',
'Understand how text becomes tokens and fits into a context window.',
'Trace the interactions among queries, keys and values.',
'Separate pretraining, post-training and inference.',
'Explore how examples and intermediate steps influence model responses.',
'Describe tools and validate arguments and results across interfaces.',
'Observe results, update the plan and decide when to stop.',
'Retrieve supporting evidence before generating a response.',
'Combine lexical relevance with semantic similarity.',
'Find approximate neighbors, fuse rankings and rescore candidates.',
'Measure retrieval quality with recall, precision, MRR and NDCG.',
'Connect execution traces to measurable task outcomes.',
'Separate untrusted content from instructions and enforce permissions.',
'Describe directions and lengths using dot products and norms.',
'Represent linear transformations and compose them with matrices.',
'Express positions and directions relative to coordinate frames.',
'Combine position and orientation to represent a rigid body.',
'Measure local rates of change in one or more dimensions.',
'Compute gradients through a sequence of transformations.',
'Update beliefs using conditional probabilities and evidence.',
'Describe uncertainty with means, variance and probability distributions.',
'Choose an objective and search for better parameter values.',
'Compare prediction from labels with structure discovery in unlabeled data.',
'Check whether a model performs well on unseen examples.',
'Adjust parameters using gradients and a learning rate.',
'Compose layers and propagate loss gradients through them.',
'Build a training loop with tensors, autograd and an optimizer.',
'Extract objects and spatial cues from images.',
'Learn a policy from actions, observations and rewards.',
'Learn actions from expert demonstrations.',
'Represent joint positions, velocities and available motion.',
'Calculate end-effector pose from joint values.',
'Find joint configurations that reach a target pose.',
'Relate forces and torques to motion.',
'Compare visual, range and inertial sensor measurements.',
'Estimate a moving robot’s state from noisy observations.',
'Plan routes on a graph with a heuristic and account for obstacles.',
'Find feasible trajectories subject to collision constraints.',
'Correct errors with proportional, integral and derivative terms.',
'Build a map while estimating the robot’s location.',
'Connect nodes using topics, services and actions.',
'Maintain time-dependent transformations between coordinate frames.',
'Load a scene, advance the physics simulation and read state.',
'Interpret images and language together.',
'Predict actions from visual inputs and language instructions.',
'Predict how an environment evolves in response to actions.',
'Study policies trained across many tasks and robots.',
'Train control policies with environment feedback.',
'Reduce the gap between simulation and physical operation.',
'Check constraints before execution and monitor the outcome.'
]
if(useEnglish){
 branches.flatMap(b=>b.groups.flatMap(g=>g.nodes)).forEach((n,i)=>{n.desc=summariesEN[i];n.evidence=''})
 const phases=[
 ['Weeks 1–3','Relate the robot and its target using vectors, matrices and poses.','Explain a simulated end-effector pose in world coordinates.'],
 ['Simulation','Use Python to load a robot and control its joints.','Repeat a joint movement and read the resulting state.'],
 ['Motion','Connect inverse kinematics to planning and control.','Move toward a target while respecting obstacles.'],
 ['Integration','Connect ROS nodes, sensors and frame transforms.','Pass a target through a working ROS pipeline.'],
 ['Perception','Estimate object poses from sensor measurements.','Locate an object in robot coordinates.'],
 ['Agent','Translate instructions into constrained robot skills.','Use feedback to verify the requested outcome.'],
 ['Transfer','Learn from demonstrations and feedback.','Evaluate a policy beyond its training conditions.']]
 phaseData.forEach((p,i)=>{[p.duration,p.desc,p.deliver]=phases[i];p.tasks=[]})
 const details=['Install MuJoCo and open its viewer.','Load a Franka Panda and inspect its joints.','Read state in Python and move one joint.','Add a table, cup and tray. Verify collisions.','Use camera observations to estimate object position.','Complete a repeatable pick-and-place task.','Convert a command into constrained skill calls.','Observe the outcome and replan on failure.']
 milestones.forEach((m,i)=>m.desc=details[i])
}
