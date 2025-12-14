# 👋 DEVELOPER ONBOARDING GUIDE
## Professional Library Management System - Java Edition

**Welcome to the team!** This guide will get you productive in 30 minutes.

---

## ⏱️ 30-MINUTE QUICK START

### Minute 0-5: Understand the Project
- **What**: Professional desktop Library Management System
- **Why**: Enterprise-grade application for library operations
- **How**: JavaFX UI + SQL Server database + Java 17
- **Status**: Phase 1 (Infrastructure) complete - Ready to build Phase 2 (UI)

### Minute 5-10: Set Up Your Environment

**Prerequisites Check**:
```bash
# Check Java version (must be 17+)
java -version

# Check Maven version (must be 3.8+)
mvn --version

# Check SQL Server connection
sqlcmd -S localhost -U sa -P YourPassword -Q "SELECT 1"
```

**Install Missing Tools**:
- Java 17 JDK: Download from oracle.com
- Maven: Download from maven.apache.org  
- SQL Server: Already provided
- IDE: Use IntelliJ IDEA, Eclipse, or VS Code

### Minute 10-15: Get Project Running

```bash
# Step 1: Navigate to project
cd d:\Projects\LibraryManagementJava

# Step 2: Download dependencies (first time only, takes 2-3 min)
mvn clean install

# Step 3: Update database credentials
# Edit: src/main/resources/config.properties
# Change these lines:
# db.server=localhost
# db.port=1433  
# db.name=LibraryManagement
# db.user=sa
# db.password=YourPassword

# Step 4: Run the app
mvn javafx:run

# Step 5: You should see login screen!
# Try logging in with any username/password (demo mode)
```

### Minute 15-20: Explore the Code

```bash
# View project structure
ls src/main/java/com/library/

# See what's in each folder
ls src/main/java/com/library/models/
ls src/main/java/com/library/dao/
ls src/main/java/com/library/views/
ls src/main/java/com/library/utils/
```

### Minute 20-30: Read Key Documentation

1. **[PROJECT_INDEX.md](PROJECT_INDEX.md)** (5 min)
   - Links to all documentation
   - Quick navigation guide

2. **[QUICK_REFERENCE.md](d:\Projects\LibraryManagementJava\QUICK_REFERENCE.md)** (15 min)
   - Code patterns you'll use
   - Database operations
   - Form validation
   - Creating dialogs

3. **[PROJECT_STRUCTURE.md](d:\Projects\LibraryManagementJava\PROJECT_STRUCTURE.md)** (10 min)
   - Architecture overview
   - What each file does
   - Design patterns used

---

## 📚 ESSENTIAL KNOWLEDGE IN 10 MINUTES

### Architecture (MVC + DAO)

**Models** (Entity Classes):
```
models/
├── Member.java         ← Library members
├── Book.java          ← Book catalog
├── Employee.java      ← Staff
├── Loan.java          ← Book loans
├── Reservation.java   ← Book reservations
├── Course.java        ← Educational courses
├── Activity.java      ← Library events
└── Fine.java          ← Late fees
```

Each model represents a database table.

**Views** (User Interface):
```
views/
├── Main.java          ← Application entry point
├── LoginView.java     ← Login screen
├── MainWindow.java    ← Main app window
└── [8+ pages TBD]     ← Pages you'll implement
```

**DAOs** (Database Operations):
```
dao/
├── MemberDAO.java     ← Database ops for members
├── BookDAO.java       ← Database ops for books
├── [6 more...]        ← Same pattern
```

Each DAO has CRUD methods:
- `getAll()` - Get all records
- `getById(id)` - Get one record
- `create(entity)` - Add new record
- `update(entity)` - Modify record
- `delete(id)` - Remove record
- `search(term)` - Search function

**Utilities** (Helper Classes):
```
utils/
├── DatabaseConnection.java   ← Database pool
├── SessionManager.java       ← User session
├── ValidationUtil.java       ← Input validation
└── UIUtil.java              ← UI styling
```

### Typical Code Flow

```
1. User clicks button in View
   ↓
2. View calls DAO method
   ↓
3. DAO executes SQL query
   ↓
4. DAO returns data/status
   ↓
5. View displays results
   ↓
6. User sees results
```

### Example: Display Members List

```java
// 1. In MembersView.java, load data:
MemberDAO dao = new MemberDAO();
List<Member> members = dao.getAllMembers();

// 2. Put in TableView:
tableView.setItems(FXCollections.observableArrayList(members));

// 3. User sees table full of members!
```

---

## 💻 YOUR FIRST CODING TASKS

### Task 1: Create a Simple View (2 hours)

**Goal**: Create a view that displays data in a table

**Steps**:
1. Create file: `src/main/java/com/library/views/MembersView.java`
2. Copy structure from `LoginView.java`
3. Create a TableView with Member data
4. Load members from MemberDAO
5. Run and verify it displays

**Code Template**:
```java
import javafx.geometry.Insets;
import javafx.scene.layout.VBox;
import javafx.scene.control.TableView;
import javafx.scene.control.TableColumn;
import javafx.scene.control.cell.PropertyValueFactory;
import javafx.collections.FXCollections;
import com.library.models.Member;
import com.library.dao.MemberDAO;
import java.util.List;

public class MembersView extends VBox {
    private TableView<Member> tableView;
    private MemberDAO dao;
    
    public MembersView() {
        this.dao = new MemberDAO();
        initializeUI();
        loadData();
    }
    
    private void initializeUI() {
        // Create TableView
        tableView = new TableView<>();
        
        // Create columns
        TableColumn<Member, Integer> idCol = new TableColumn<>("ID");
        idCol.setCellValueFactory(new PropertyValueFactory<>("memberId"));
        
        TableColumn<Member, String> nameCol = new TableColumn<>("Name");
        nameCol.setCellValueFactory(new PropertyValueFactory<>("memberName"));
        
        TableColumn<Member, String> emailCol = new TableColumn<>("Email");
        emailCol.setCellValueFactory(new PropertyValueFactory<>("email"));
        
        // Add columns to table
        tableView.getColumns().addAll(idCol, nameCol, emailCol);
        
        // Add to layout
        this.setPadding(new Insets(10));
        this.setSpacing(10);
        this.getChildren().add(tableView);
    }
    
    private void loadData() {
        List<Member> members = dao.getAllMembers();
        tableView.setItems(FXCollections.observableArrayList(members));
    }
}
```

**Validation**: 
- [ ] View compiles without errors
- [ ] View displays table
- [ ] Table shows member data
- [ ] No database errors in console

### Task 2: Add Search Functionality (2 hours)

**Goal**: Add search field that filters members

**Code**:
```java
// In initializeUI(), add this:
TextField searchField = new TextField();
searchField.setPromptText("Search members...");
searchField.setPrefWidth(300);

// When text changes, search
searchField.textProperty().addListener((obs, oldVal, newVal) -> {
    if (newVal.isEmpty()) {
        loadData();
    } else {
        List<Member> results = dao.searchMembers(newVal);
        tableView.setItems(FXCollections.observableArrayList(results));
    }
});

// Add to layout BEFORE tableView
this.getChildren().add(searchField);
```

**Validation**:
- [ ] Search field appears at top
- [ ] Type in search field
- [ ] Results filter automatically
- [ ] Clear search restores all members

### Task 3: Add Add/Edit/Delete Buttons (4 hours)

**Goal**: Implement CRUD operations

**Code Structure**:
```java
// In initializeUI(), add buttons:
Button addBtn = UIUtil.createButton("Add Member");
Button editBtn = UIUtil.createButton("Edit Member");
Button deleteBtn = UIUtil.createDangerButton("Delete");

// Button actions:
addBtn.setOnAction(e -> showAddDialog());
editBtn.setOnAction(e -> showEditDialog());
deleteBtn.setOnAction(e -> showDeleteConfirmation());

// Helper methods:
private void showAddDialog() {
    Dialog<ButtonType> dialog = new Dialog<>();
    // ... create form ...
    Optional<ButtonType> result = dialog.showAndWait();
    if (result.isPresent() && result.get() == ButtonType.OK) {
        // Create member and save to database
        dao.createMember(newMember);
        loadData(); // Refresh table
    }
}

private void showEditDialog() {
    // Get selected member from table
    Member selected = tableView.getSelectionModel().getSelectedItem();
    // ... show dialog with current data ...
    // ... update and save ...
}

private void showDeleteConfirmation() {
    // Get selected member
    // Ask user "Are you sure?"
    // Delete if yes
}
```

**Validation**:
- [ ] Add button opens dialog
- [ ] Can fill in form and save
- [ ] New member appears in table
- [ ] Edit button works
- [ ] Delete button works with confirmation

---

## 🔍 CODE REVIEW CHECKLIST

Before submitting code, verify:

- [ ] **No Compiler Errors**: Run `mvn compile`
- [ ] **No Console Errors**: Check logs during execution
- [ ] **Input Validation**: Use ValidationUtil for form inputs
- [ ] **Error Handling**: Try/catch for database operations
- [ ] **Database Operations**: Use DAO methods (don't write SQL)
- [ ] **UI Consistency**: Use UIUtil for buttons and styling
- [ ] **Comments**: Add comments for complex logic
- [ ] **Performance**: No infinite loops or blocking operations
- [ ] **Security**: No user input directly in SQL queries

---

## 🐛 DEBUGGING TIPS

### Problem: "Database connection refused"
**Solution**:
1. Verify SQL Server is running: `sqlcmd -S localhost`
2. Check credentials in config.properties
3. Verify database exists in SQL Server

### Problem: "Class not found: MemberDAO"
**Solution**:
1. Run: `mvn clean compile`
2. Verify file exists in correct folder
3. Check package name matches import

### Problem: "Table is empty after adding record"
**Solution**:
1. Check DAO.create() returns true (database operation succeeded)
2. Add logging: `logger.info("Created member: " + member.getId());`
3. Reload data after operation: `loadData()`

### Problem: "JavaFX application not rendering"
**Solution**:
1. Run: `mvn clean javafx:run`
2. Check error messages in console
3. Verify all dependencies downloaded: `mvn dependency:resolve`

---

## 📖 DOCUMENTATION QUICK REFERENCE

| Question | Answer Location |
|----------|-----------------|
| How do I get started? | QUICK_START.md |
| What's the architecture? | PROJECT_STRUCTURE.md |
| How do I use the database? | QUICK_REFERENCE.md |
| What code patterns should I follow? | QUICK_REFERENCE.md |
| What are the next tasks? | DEVELOPMENT_CHECKLIST.md |
| What's the project status? | STATUS_REPORT.md |
| How do I set up the database? | README.md |
| What features are included? | README.md |

---

## 👥 TEAM COMMUNICATION

### Daily Standup
- What you accomplished yesterday
- What you're working on today
- Any blockers or issues

### Code Review
1. Implement feature
2. Create Pull Request
3. Team reviews code
4. Make requested changes
5. Merge when approved

### Issue Tracking
- Use task system to track assignments
- Update status daily
- Report blockers immediately

---

## 🎓 LEARNING RESOURCES

### Java
- **Oracle Java Tutorials**: docs.oracle.com
- **Effective Java**: Book by Joshua Bloch
- **Java Concurrency in Practice**: Book by Brian Goetz

### JavaFX
- **JavaFX Official Docs**: docs.oracle.com/javase
- **FXML Guide**: Part of JavaFX docs
- **Material Design**: material.io/design

### SQL & Databases
- **SQL Server Documentation**: docs.microsoft.com
- **Database Design**: Book by C.J. Date
- **SQL Performance**: Website sqlshack.com

### Best Practices
- **Clean Code**: Book by Robert C. Martin
- **Design Patterns**: Book by Gang of Four
- **Refactoring**: Book by Martin Fowler

---

## 🚀 PRODUCTIVITY TIPS

### IDE Shortcuts (IntelliJ IDEA)
- **Ctrl + Space**: Autocomplete
- **Ctrl + /**: Toggle comment
- **Ctrl + N**: New file/class
- **Alt + Enter**: Quick fix
- **Ctrl + Shift + F**: Format code
- **F6**: Run program

### Maven Commands You'll Use Often
```bash
mvn clean install          # Build & download deps
mvn javafx:run            # Run the application
mvn compile               # Compile only
mvn clean                 # Remove build files
mvn test                  # Run tests
```

### Git Workflow
```bash
git pull                  # Get latest code
git checkout -b feature   # Create feature branch
# ... make changes ...
git add .                 # Stage changes
git commit -m "message"   # Commit changes
git push                  # Push to repository
# Create Pull Request in GitHub
```

---

## ✅ YOUR FIRST WEEK CHECKLIST

**Day 1**:
- [ ] Set up development environment
- [ ] Get application running locally
- [ ] Read PROJECT_STRUCTURE.md
- [ ] Explore the codebase

**Day 2**:
- [ ] Read QUICK_REFERENCE.md
- [ ] Study existing DAO patterns
- [ ] Review entity models
- [ ] Understand MVC architecture

**Day 3-4**:
- [ ] Implement first view (task #1)
- [ ] Get feedback from senior dev
- [ ] Make corrections

**Day 5**:
- [ ] Implement second view (task #2)
- [ ] Add search functionality
- [ ] Complete code review
- [ ] Merge to main branch

---

## 🎯 SUCCESS CRITERIA

You're productive when you can:

✅ Build and run the application
✅ Understand the MVC architecture
✅ Read and modify existing DAOs
✅ Create a new view with a table
✅ Add CRUD operations (Create, Read, Update, Delete)
✅ Implement search/filter functionality
✅ Use ValidationUtil for input validation
✅ Use UIUtil for consistent styling
✅ Write database operations using DAOs
✅ Debug issues using logs and IDE tools

---

## 📞 GETTING HELP

**Quick Questions**: Ask team members in chat
**Complex Issues**: Schedule pairing session
**Stuck on Task**: Review documentation, then ask
**Bug Reports**: Create issue with:
  - What you were doing
  - What happened
  - What should have happened
  - Error message/log

---

## 🎉 WELCOME ABOARD!

You're now ready to start contributing to the project. 

**Your role**:
- Implement UI pages (Phase 2)
- Write clean, well-documented code
- Participate in code reviews
- Help teammates when they get stuck
- Suggest improvements

**Remember**:
- It's OK to ask questions
- Code quality > Speed
- Document your changes
- Test thoroughly before submitting
- Have fun! 

---

**Happy Coding! 🚀**

*Questions? See the documentation index in PROJECT_INDEX.md*

**Next**: Follow the [DEVELOPMENT_CHECKLIST.md](d:\Projects\LibraryManagementJava\DEVELOPMENT_CHECKLIST.md) to implement Phase 2 UI views.
